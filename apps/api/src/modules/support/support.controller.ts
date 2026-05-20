import { Body, Controller, Post, Req } from "@nestjs/common";
import { Request } from "express";
import { CreateSupportTicketDto } from "./dto";
import { SupportService } from "./support.service";

@Controller("support")
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Post("tickets")
  create(@Req() request: Request & { user?: { sub: string } }, @Body() dto: CreateSupportTicketDto) {
    return this.support.create(request.user?.sub, dto);
  }
}
