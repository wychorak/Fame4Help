import { IsEmail, IsString, MaxLength } from "class-validator";

export class CreateSupportTicketDto {
  @IsString()
  category!: "bug_report" | "account_help" | "report_user" | "payment_issue" | "contact_support";

  @IsEmail()
  email!: string;

  @IsString()
  @MaxLength(100)
  subject!: string;

  @IsString()
  @MaxLength(2000)
  message!: string;
}
