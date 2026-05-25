import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import helmet from "helmet";
import { AppModule } from "./modules/app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true });
  const config = app.get(ConfigService);
  const origins = config.get<string>("CORS_ORIGINS")?.split(",") ?? ["http://localhost:3001"];

  app.use(helmet());
  app.enableCors({
    origin: origins,
    credentials: true
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true
    })
  );
  app.setGlobalPrefix("v1");

  const port = config.get<number>("PORT") ?? config.get<number>("API_PORT") ?? 3000;
  await app.listen(port);
}

void bootstrap();
