import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { AccountType, UserStatus } from "@prisma/client";
import * as argon2 from "argon2";
import { createHash, randomBytes } from "crypto";
import { OAuth2Client } from "google-auth-library";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { PrismaService } from "../prisma/prisma.service";
import { AppleOAuthDto, GoogleOAuthDto, LoginDto, RegisterDto, ResetPasswordDto } from "./dto";

const appleJwks = createRemoteJWKSet(new URL("https://appleid.apple.com/auth/keys"));

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService
  ) {}

  async register(dto: RegisterDto) {
    if (dto.accountType === AccountType.ADMIN) {
      throw new BadRequestException("Admin accounts cannot be self-registered.");
    }

    const existing = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (existing) {
      throw new BadRequestException("Email is already registered.");
    }

    const passwordHash = await argon2.hash(this.withPepper(dto.password));
    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        accountType: dto.accountType,
        passwordHash,
        status: UserStatus.PENDING_EMAIL,
        settings: { create: {} },
        profile: {
          create: {
            username: await this.createUsername(dto.email),
            profileTheme: dto.accountType === AccountType.PUBLIC_FIGURE ? "instagram" : "tech"
          }
        }
      },
      include: { profile: true }
    });
    const emailVerificationToken = await this.createEmailVerificationToken(user.id);

    return {
      ...(await this.issueTokens(user.id, user.email, user.accountType)),
      emailVerificationRequired: true,
      ...(this.isProduction() ? {} : { emailVerificationToken })
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (!user?.passwordHash || user.status === UserStatus.DELETED || user.status === UserStatus.SUSPENDED) {
      throw new UnauthorizedException("Invalid credentials.");
    }

    const ok = await argon2.verify(user.passwordHash, this.withPepper(dto.password));
    if (!ok) {
      throw new UnauthorizedException("Invalid credentials.");
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    return this.issueTokens(user.id, user.email, user.accountType, dto.deviceId);
  }

  async refresh(refreshToken: string) {
    try {
      const payload = await this.verifyRefreshToken(refreshToken);
      const session = await this.findValidSession(payload.sub, refreshToken);
      if (!session) {
        throw new UnauthorizedException("Invalid refresh token.");
      }

      await this.prisma.session.update({
        where: { id: session.id },
        data: { revokedAt: new Date() }
      });

      const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user || user.status === UserStatus.DELETED || user.status === UserStatus.SUSPENDED) {
        throw new UnauthorizedException("Invalid refresh token.");
      }

      return this.issueTokens(user.id, user.email, user.accountType, session.deviceId ?? undefined);
    } catch {
      throw new UnauthorizedException("Invalid refresh token.");
    }
  }

  async logout(refreshToken: string) {
    try {
      const payload = await this.verifyRefreshToken(refreshToken);
      const session = await this.findValidSession(payload.sub, refreshToken);
      if (session) {
        await this.prisma.session.update({
          where: { id: session.id },
          data: { revokedAt: new Date() }
        });
      }
    } catch {
      // Logout should be idempotent and should not reveal token validity.
    }

    return { ok: true };
  }

  async googleLogin(dto: GoogleOAuthDto) {
    if (dto.accountType === AccountType.ADMIN) {
      throw new BadRequestException("Admin accounts cannot be self-registered.");
    }

    const clientIds = this.getGoogleClientIds();
    if (clientIds.length === 0) {
      throw new BadRequestException("Google OAuth client IDs are not configured.");
    }

    let ticket;
    try {
      ticket = await new OAuth2Client().verifyIdToken({
        idToken: dto.idToken,
        audience: clientIds
      });
    } catch {
      throw new UnauthorizedException("Invalid Google token.");
    }
    const payload = ticket.getPayload();
    if (!payload?.sub || !payload.email) {
      throw new UnauthorizedException("Invalid Google token.");
    }

    const email = payload.email.toLowerCase();
    const googleSub = payload.sub;
    const emailVerifiedAt = payload.email_verified ? new Date() : null;

    const user = await this.findOrCreateOAuthUser({
      provider: "google",
      providerUserId: googleSub,
      email,
      emailVerifiedAt,
      accountType: dto.accountType,
      profileTheme: "instagram"
    });

    if (user.status === UserStatus.DELETED || user.status === UserStatus.SUSPENDED) {
      throw new UnauthorizedException("Account is not available.");
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        ...(emailVerifiedAt && !user.emailVerifiedAt ? { emailVerifiedAt, status: UserStatus.ACTIVE } : {})
      }
    });

    return this.issueTokens(user.id, user.email, user.accountType, dto.deviceId);
  }

  async appleLogin(dto: AppleOAuthDto) {
    if (dto.accountType === AccountType.ADMIN) {
      throw new BadRequestException("Admin accounts cannot be self-registered.");
    }

    const audiences = this.getAppleAudiences();
    if (audiences.length === 0) {
      throw new BadRequestException("Apple Sign in audiences are not configured.");
    }

    let payload;
    try {
      const verified = await jwtVerify(dto.identityToken, appleJwks, {
        issuer: "https://appleid.apple.com",
        audience: audiences
      });
      payload = verified.payload;
    } catch {
      throw new UnauthorizedException("Invalid Apple token.");
    }

    const appleSub = typeof payload.sub === "string" ? payload.sub : undefined;
    const tokenEmail = typeof payload.email === "string" ? payload.email.toLowerCase() : undefined;
    const email = tokenEmail ?? dto.email?.toLowerCase();
    if (!appleSub) {
      throw new UnauthorizedException("Invalid Apple token.");
    }

    const linkedAccount = await this.prisma.oAuthAccount.findUnique({
      where: {
        provider_providerUserId: {
          provider: "apple",
          providerUserId: appleSub
        }
      },
      include: { user: true }
    });

    if (!linkedAccount && !email) {
      throw new BadRequestException("Apple did not return an email. Try again or contact support.");
    }

    const emailVerifiedAt = payload.email_verified === true || payload.email_verified === "true" ? new Date() : null;
    const user = linkedAccount?.user ?? (await this.findOrCreateOAuthUser({
      provider: "apple",
      providerUserId: appleSub,
      email: email!,
      emailVerifiedAt,
      accountType: dto.accountType,
      profileTheme: "tech"
    }));

    if (user.status === UserStatus.DELETED || user.status === UserStatus.SUSPENDED) {
      throw new UnauthorizedException("Account is not available.");
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        ...(emailVerifiedAt && !user.emailVerifiedAt ? { emailVerifiedAt, status: UserStatus.ACTIVE } : {})
      }
    });

    return this.issueTokens(user.id, user.email, user.accountType, dto.deviceId);
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user || user.status === UserStatus.DELETED || user.status === UserStatus.SUSPENDED) {
      return { ok: true };
    }

    const resetToken = await this.createPasswordResetToken(user.id);
    return {
      ok: true,
      ...(this.isProduction() ? {} : { resetToken })
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const tokenHash = this.hashToken(dto.token);
    const resetToken = await this.prisma.passwordResetToken.findFirst({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
        user: { status: { notIn: [UserStatus.DELETED, UserStatus.SUSPENDED] } }
      },
      include: { user: true }
    });
    if (!resetToken) {
      throw new BadRequestException("Invalid or expired reset token.");
    }

    const passwordHash = await argon2.hash(this.withPepper(dto.password));
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash }
      }),
      this.prisma.passwordResetToken.update({
        where: { id: resetToken.id },
        data: { usedAt: new Date() }
      }),
      this.prisma.session.updateMany({
        where: { userId: resetToken.userId, revokedAt: null },
        data: { revokedAt: new Date() }
      })
    ]);

    return { ok: true };
  }

  async verifyEmail(token: string) {
    const tokenHash = this.hashToken(token);
    const verificationToken = await this.prisma.emailVerificationToken.findFirst({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
        user: { status: { not: UserStatus.DELETED } }
      }
    });
    if (!verificationToken) {
      throw new BadRequestException("Invalid or expired verification token.");
    }

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: verificationToken.userId },
        data: { status: UserStatus.ACTIVE, emailVerifiedAt: new Date() }
      }),
      this.prisma.emailVerificationToken.update({
        where: { id: verificationToken.id },
        data: { usedAt: new Date() }
      })
    ]);

    return { ok: true };
  }

  async deleteMe(userId: string) {
    const deletedAt = new Date();
    const deletedUsername = `deleted_${userId.replace(/-/g, "")}`;
    await this.prisma.$transaction([
      this.prisma.session.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: deletedAt }
      }),
      this.prisma.oAuthAccount.deleteMany({ where: { userId } }),
      this.prisma.passwordResetToken.deleteMany({ where: { userId } }),
      this.prisma.emailVerificationToken.deleteMany({ where: { userId } }),
      this.prisma.socialLink.deleteMany({ where: { profile: { userId } } }),
      this.prisma.achievement.deleteMany({ where: { profile: { userId } } }),
      this.prisma.profile.updateMany({
        where: { userId },
        data: {
          firstName: null,
          lastName: null,
          username: deletedUsername,
          avatarUploadId: null,
          contactEmail: null,
          bio: null,
          categories: []
        }
      }),
      this.prisma.userSettings.updateMany({
        where: { userId },
        data: {
          pushEnabled: false,
          emailEnabled: false,
          marketingEnabled: false,
          firebasePushToken: null
        }
      }),
      this.prisma.upload.updateMany({
        where: { ownerId: userId },
        data: { status: "REJECTED" }
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: {
          email: `deleted-${userId}@deleted.fame4help.local`,
          passwordHash: null,
          status: UserStatus.DELETED,
          deletedAt
        }
      })
    ]);

    return { ok: true };
  }

  async exportMe(userId: string) {
    const [user, ownedCampaigns, applications, savedCampaigns, reports, supportTickets, conversationMemberships, sentMessages] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          accountType: true,
          status: true,
          emailVerifiedAt: true,
          lastLoginAt: true,
          deletedAt: true,
          createdAt: true,
          updatedAt: true,
          profile: { include: { socialLinks: true, achievements: true } },
          oauthAccounts: { select: { provider: true, email: true, createdAt: true } },
          settings: true
        }
      }),
      this.prisma.campaign.findMany({ where: { ownerId: userId } }),
      this.prisma.application.findMany({ where: { applicantId: userId } }),
      this.prisma.savedCampaign.findMany({ where: { userId } }),
      this.prisma.report.findMany({ where: { reporterId: userId } }),
      this.prisma.supportTicket.findMany({ where: { userId } }),
      this.prisma.conversationParticipant.findMany({
        where: { userId },
        select: { conversationId: true, folder: true, mutedAt: true, blockedAt: true, lastReadAt: true, createdAt: true }
      }),
      this.prisma.message.findMany({
        where: { senderId: userId },
        orderBy: { createdAt: "asc" },
        select: { id: true, conversationId: true, body: true, imageUrl: true, createdAt: true, deletedAt: true }
      })
    ]);

    if (!user || user.status === UserStatus.DELETED) {
      throw new UnauthorizedException("Account is not available.");
    }

    return {
      exportedAt: new Date().toISOString(),
      user,
      ownedCampaigns,
      applications,
      savedCampaigns,
      reports,
      supportTickets,
      conversationMemberships,
      sentMessages
    };
  }

  private async issueTokens(userId: string, email: string, accountType: AccountType, deviceId?: string) {
    const payload = { sub: userId, email, accountType };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.get<string>("JWT_ACCESS_SECRET") ?? "dev-access-secret",
      expiresIn: "15m"
    });
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: this.config.get<string>("JWT_REFRESH_SECRET") ?? "dev-refresh-secret",
      expiresIn: "30d"
    });

    await this.prisma.session.create({
      data: {
        userId,
        deviceId: deviceId ?? null,
        refreshTokenHash: await argon2.hash(refreshToken),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      }
    });

    return { accessToken, refreshToken, accountType, userId };
  }

  private withPepper(password: string) {
    return `${password}${this.config.get<string>("PASSWORD_PEPPER") ?? "dev-pepper"}`;
  }

  private async createPasswordResetToken(userId: string) {
    const token = this.createSecureToken();
    await this.prisma.passwordResetToken.create({
      data: {
        userId,
        tokenHash: this.hashToken(token),
        expiresAt: new Date(Date.now() + 30 * 60 * 1000)
      }
    });
    return token;
  }

  private async createEmailVerificationToken(userId: string) {
    const token = this.createSecureToken();
    await this.prisma.emailVerificationToken.create({
      data: {
        userId,
        tokenHash: this.hashToken(token),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
      }
    });
    return token;
  }

  private createSecureToken() {
    return randomBytes(32).toString("base64url");
  }

  private hashToken(token: string) {
    return createHash("sha256").update(`${token}${this.config.get<string>("PASSWORD_PEPPER") ?? "dev-pepper"}`).digest("hex");
  }

  private isProduction() {
    return this.config.get<string>("NODE_ENV") === "production";
  }

  private verifyRefreshToken(refreshToken: string) {
    return this.jwt.verifyAsync<{ sub: string; email: string; accountType: AccountType }>(refreshToken, {
      secret: this.config.get<string>("JWT_REFRESH_SECRET") ?? "dev-refresh-secret"
    });
  }

  private async findValidSession(userId: string, refreshToken: string) {
    const sessions = await this.prisma.session.findMany({
      where: {
        userId,
        revokedAt: null,
        expiresAt: { gt: new Date() }
      },
      orderBy: { createdAt: "desc" },
      take: 10
    });

    for (const session of sessions) {
      if (await argon2.verify(session.refreshTokenHash, refreshToken)) {
        return session;
      }
    }

    return null;
  }

  private getGoogleClientIds() {
    return [
      ...(this.config.get<string>("GOOGLE_OAUTH_CLIENT_IDS") ?? "").split(","),
      this.config.get<string>("GOOGLE_CLIENT_ID") ?? ""
    ]
      .map((clientId) => clientId.trim())
      .filter(Boolean);
  }

  private getAppleAudiences() {
    return [
      ...(this.config.get<string>("APPLE_AUTH_AUDIENCES") ?? "").split(","),
      this.config.get<string>("APPLE_BUNDLE_ID") ?? "",
      this.config.get<string>("APPLE_SERVICE_ID") ?? ""
    ]
      .map((audience) => audience.trim())
      .filter(Boolean);
  }

  private async findOrCreateOAuthUser(input: {
    provider: string;
    providerUserId: string;
    email: string;
    emailVerifiedAt: Date | null;
    accountType?: AccountType | undefined;
    profileTheme: string;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const linkedAccount = await tx.oAuthAccount.findUnique({
        where: {
          provider_providerUserId: {
            provider: input.provider,
            providerUserId: input.providerUserId
          }
        },
        include: { user: true }
      });

      if (linkedAccount) {
        return linkedAccount.user;
      }

      const existingUser = await tx.user.findUnique({ where: { email: input.email } });
      if (existingUser) {
        if (existingUser.status === UserStatus.DELETED || existingUser.status === UserStatus.SUSPENDED) {
          throw new UnauthorizedException("Account is not available.");
        }

        await tx.oAuthAccount.create({
          data: {
            userId: existingUser.id,
            provider: input.provider,
            providerUserId: input.providerUserId,
            email: input.email
          }
        });
        return existingUser;
      }

      const accountType = input.accountType ?? AccountType.PUBLIC_FIGURE;
      return tx.user.create({
        data: {
          email: input.email,
          accountType,
          status: input.emailVerifiedAt ? UserStatus.ACTIVE : UserStatus.PENDING_EMAIL,
          emailVerifiedAt: input.emailVerifiedAt,
          settings: { create: {} },
          oauthAccounts: {
            create: {
              provider: input.provider,
              providerUserId: input.providerUserId,
              email: input.email
            }
          },
          profile: {
            create: {
              username: await this.createUsername(input.email),
              profileTheme: accountType === AccountType.PUBLIC_FIGURE ? input.profileTheme : "tech"
            }
          }
        }
      });
    });
  }

  private async createUsername(email: string) {
    const base = email.split("@")[0]?.replace(/[^a-zA-Z0-9_]/g, "").slice(0, 18).toLowerCase() || "user";
    const suffix = Math.floor(1000 + Math.random() * 9000);
    return `${base}${suffix}`;
  }
}
