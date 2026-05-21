import { Body, Controller, Delete, Get, Post, UseGuards } from "@nestjs/common";
import { AuthUser, CurrentUser } from "./current-user.decorator";
import { ForgotPasswordDto, GoogleOAuthDto, LoginDto, LogoutDto, RefreshDto, RegisterDto, ResetPasswordDto, VerifyEmailDto } from "./dto";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "./jwt-auth.guard";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("register")
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post("login")
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Post("refresh")
  refresh(@Body() dto: RefreshDto) {
    return this.auth.refresh(dto.refreshToken);
  }

  @Post("logout")
  logout(@Body() dto: LogoutDto) {
    return this.auth.logout(dto.refreshToken);
  }

  @Post("oauth/google")
  googleLogin(@Body() dto: GoogleOAuthDto) {
    return this.auth.googleLogin(dto);
  }

  @Post("forgot-password")
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.auth.forgotPassword(dto.email);
  }

  @Post("reset-password")
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.auth.resetPassword(dto);
  }

  @Post("verify-email")
  verifyEmail(@Body() dto: VerifyEmailDto) {
    return this.auth.verifyEmail(dto.token);
  }

  @UseGuards(JwtAuthGuard)
  @Delete("me")
  deleteMe(@CurrentUser() user: AuthUser) {
    return this.auth.deleteMe(user.sub);
  }

  @Get("oauth/google")
  google() {
    return { provider: "google", status: "use-post-oauth-google-with-id-token" };
  }

  @Get("oauth/instagram")
  instagram() {
    return { provider: "instagram", status: "configure-oauth-client" };
  }

  @UseGuards(JwtAuthGuard)
  @Get("me")
  me(@CurrentUser() user: AuthUser) {
    return user;
  }
}
