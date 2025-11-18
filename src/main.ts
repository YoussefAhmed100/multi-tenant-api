
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { TenantMiddleware } from './common/middleware/tenant.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(new TenantMiddleware().use); // ربط middleware tenant
  await app.listen(3000);
}
bootstrap();
