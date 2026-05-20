import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { AuthUser, CurrentUser } from "../auth/current-user.decorator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { AddAchievementDto, AddSocialLinkDto, UpdateProfileDto } from "./dto";
import { ProfilesService } from "./profiles.service";

@Controller("profiles")
export class ProfilesController {
  constructor(private readonly profiles: ProfilesService) {}

  @UseGuards(JwtAuthGuard)
  @Get("me")
  getMine(@CurrentUser() user: AuthUser) {
    return this.profiles.getMine(user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Patch("me")
  updateMine(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.profiles.updateMine(user.sub, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post("me/social-links")
  addSocialLink(@CurrentUser() user: AuthUser, @Body() dto: AddSocialLinkDto) {
    return this.profiles.addSocialLink(user.sub, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post("me/achievements")
  addAchievement(@CurrentUser() user: AuthUser, @Body() dto: AddAchievementDto) {
    return this.profiles.addAchievement(user.sub, dto);
  }

  @Get(":username")
  getByUsername(@Param("username") username: string) {
    return this.profiles.getByUsername(username);
  }
}
