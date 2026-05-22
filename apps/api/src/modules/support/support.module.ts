import { Module } from "@nestjs/common";
import { ModerationModule } from "../moderation/moderation.module";
import { SupportController } from "./support.controller";
import { SupportService } from "./support.service";

@Module({
  imports: [ModerationModule],
  controllers: [SupportController],
  providers: [SupportService]
})
export class SupportModule {}
