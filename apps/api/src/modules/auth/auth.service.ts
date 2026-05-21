import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { AccountType, UserStatus } from "@prisma/client";
import * as argon2 from "argon2";
import { PrismaService } from "../prisma/prisma.service";
import { LoginDto, RegisterDto } from "./dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService
  ) {}

  async register(dto: RegisterDto) {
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

    return this.issueTokens(user.id, user.email, user.accountType);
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
      const payload = await this.jwt.verifyAsync<{ sub: string; email: string; accountType: AccountType }>(refreshToken, {
        secret: this.config.get<string>("JWT_REFRESH_SECRET") ?? "dev-refresh-secret"
      });
      return this.issueTokens(payload.sub, payload.email, payload.accountType);
    } catch {
      throw new UnauthorizedException("Invalid refresh token.");
    }
  }

  forgotPassword(email: string) {
    return {
      ok: true,
      message: `If ${email} exists, a reset email will be sent.`
    };
  }

  resetPassword() {
    return { ok: true };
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

  private async createUsername(email: string) {
    const base = email.split("@")[0]?.replace(/[^a-zA-Z0-9_]/g, "").slice(0, 18).toLowerCase() || "user";
    const suffix = Math.floor(1000 + Math.random() * 9000);
    return `${base}${suffix}`;
  }
}
