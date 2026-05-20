import { BadRequestException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";
import { PrismaService } from "../prisma/prisma.service";
import { PresignUploadDto } from "./dto";

const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/heic"]);

@Injectable()
export class UploadsService {
  private readonly s3: S3Client;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService
  ) {
    this.s3 = new S3Client({
      region: this.config.get<string>("S3_REGION") ?? "eu-central-1",
      credentials: {
        accessKeyId: this.config.get<string>("S3_ACCESS_KEY_ID") ?? "local",
        secretAccessKey: this.config.get<string>("S3_SECRET_ACCESS_KEY") ?? "local"
      }
    });
  }

  async presign(userId: string, dto: PresignUploadDto) {
    if (!allowedMimeTypes.has(dto.mimeType)) {
      throw new BadRequestException("Unsupported media type.");
    }

    const extension = dto.fileName.split(".").pop()?.toLowerCase() ?? "bin";
    const key = `uploads/${userId}/${randomUUID()}.${extension}`;
    const bucket = this.config.get<string>("S3_BUCKET") ?? "fame4help-uploads";
    const publicBaseUrl = this.config.get<string>("S3_PUBLIC_BASE_URL") ?? "https://cdn.fame4help.com";
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: dto.mimeType,
      ContentLength: dto.byteSize
    });
    const signedUrl = await getSignedUrl(this.s3, command, { expiresIn: 60 * 5 });
    const upload = await this.prisma.upload.create({
      data: {
        ownerId: userId,
        key,
        url: `${publicBaseUrl}/${key}`,
        mimeType: dto.mimeType,
        byteSize: dto.byteSize
      }
    });

    return {
      upload,
      method: "PUT",
      url: signedUrl,
      headers: {
        "Content-Type": dto.mimeType
      }
    };
  }
}
