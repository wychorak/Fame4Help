import { BadRequestException, Injectable } from "@nestjs/common";

type TextInput = string | null | undefined;

const blockedPatterns = [
  { label: "threat", pattern: /\b(kill yourself|i will kill|death threat)\b/i },
  { label: "hate", pattern: /\b(nazi propaganda|racial slur|terrorist recruitment)\b/i },
  { label: "sexual exploitation", pattern: /\b(underage sexual|minor nude|child sexual)\b/i },
  { label: "scam", pattern: /\b(send crypto|seed phrase|wire transfer only|guaranteed followers)\b/i },
  { label: "spam", pattern: /\b(click here now|free money fast|dm for hacked accounts)\b/i }
];

@Injectable()
export class ContentModerationService {
  scanOrThrow(surface: string, values: TextInput[]) {
    const text = values.filter(Boolean).join(" ").slice(0, 8_000);
    const match = blockedPatterns.find((entry) => entry.pattern.test(text));
    if (!match) {
      return;
    }

    throw new BadRequestException({
      message: "Content could not be posted. Please revise it and try again.",
      moderation: {
        surface,
        reason: match.label
      }
    });
  }
}
