import { Body, Controller, Get, Param, Patch, UseGuards } from "@nestjs/common";
import { AuthUser, CurrentUser } from "../auth/current-user.decorator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { AdminGuard } from "./admin.guard";
import { AdminService } from "./admin.service";
import { ModerateUserDto, ReviewReportDto } from "./dto";

@UseGuards(JwtAuthGuard, AdminGuard)
@Controller("admin")
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get("reports")
  reports() {
    return this.admin.reports();
  }

  @Patch("users/:id/moderate")
  moderateUser(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() dto: ModerateUserDto) {
    return this.admin.moderateUser(user.sub, id, dto);
  }

  @Patch("reports/:id/review")
  reviewReport(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() dto: ReviewReportDto) {
    return this.admin.reviewReport(user.sub, id, dto);
  }
}
