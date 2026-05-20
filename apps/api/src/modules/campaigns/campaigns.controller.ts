import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { AuthUser, CurrentUser } from "../auth/current-user.decorator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CampaignsService } from "./campaigns.service";
import { ApplyCampaignDto, CampaignQueryDto, CreateCampaignDto } from "./dto";

@Controller("campaigns")
export class CampaignsController {
  constructor(private readonly campaigns: CampaignsService) {}

  @Get()
  list(@Query() query: CampaignQueryDto) {
    return this.campaigns.list(query);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateCampaignDto) {
    return this.campaigns.create(user.sub, dto);
  }

  @Get(":id")
  getById(@Param("id") id: string) {
    return this.campaigns.getById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(":id/apply")
  apply(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() dto: ApplyCampaignDto) {
    return this.campaigns.apply(id, user.sub, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post(":id/save")
  save(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.campaigns.save(id, user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id/applications")
  applications(@Param("id") id: string) {
    return this.campaigns.applications(id);
  }
}
