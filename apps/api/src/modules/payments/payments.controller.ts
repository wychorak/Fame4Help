import { Body, Controller, Headers, Post, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { AuthUser, CurrentUser } from "../auth/current-user.decorator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CreateCheckoutDto } from "./dto";
import { PaymentsService } from "./payments.service";

@Controller("payments")
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @UseGuards(JwtAuthGuard)
  @Post("stripe/checkout")
  checkout(@CurrentUser() user: AuthUser, @Body() dto: CreateCheckoutDto) {
    return this.payments.createDonationCheckout(user.sub, dto);
  }

  @Post("stripe/webhook")
  webhook(@Req() request: Request & { rawBody?: Buffer }, @Headers("stripe-signature") signature?: string) {
    return this.payments.handleWebhook(request.rawBody ?? Buffer.from(""), signature);
  }
}
