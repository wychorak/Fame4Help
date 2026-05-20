import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Stripe from "stripe";
import { PrismaService } from "../prisma/prisma.service";
import { CreateCheckoutDto } from "./dto";

@Injectable()
export class PaymentsService {
  private readonly stripe: Stripe;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService
  ) {
    this.stripe = new Stripe(this.config.get<string>("STRIPE_SECRET_KEY") ?? "sk_test_placeholder");
  }

  async createDonationCheckout(userId: string, dto: CreateCheckoutDto) {
    const successUrl = dto.successUrl ?? `${this.config.get<string>("PUBLIC_WEB_URL") ?? "http://localhost:3001"}/payments/success`;
    const cancelUrl = dto.cancelUrl ?? `${this.config.get<string>("PUBLIC_WEB_URL") ?? "http://localhost:3001"}/payments/cancel`;

    const session = await this.stripe.checkout.sessions.create({
      mode: "payment",
      success_url: successUrl,
      cancel_url: cancelUrl,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: dto.currency,
            unit_amount: dto.amount,
            product_data: {
              name: "Support Fame4Help"
            }
          }
        }
      ],
      metadata: {
        userId,
        purpose: "donation"
      }
    });

    await this.prisma.payment.create({
      data: {
        userId,
        stripePaymentId: session.id,
        amount: dto.amount,
        currency: dto.currency,
        status: "CHECKOUT_CREATED",
        metadata: { purpose: "donation" }
      }
    });

    return { id: session.id, url: session.url };
  }

  async handleWebhook(rawBody: Buffer, signature?: string) {
    const secret = this.config.get<string>("STRIPE_WEBHOOK_SECRET");
    if (!secret || !signature) return { received: false, reason: "webhook-not-configured" };

    const event = this.stripe.webhooks.constructEvent(rawBody, signature, secret);
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      await this.prisma.payment.updateMany({
        where: { stripePaymentId: session.id },
        data: { status: "PAID" }
      });
    }

    return { received: true };
  }
}
