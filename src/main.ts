import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap')
  app.enableCors();
  const port = process.env.PORT ?? 3000
  await app.listen(port);

  logger.log(`🚀 Aplicación corriendo en: http://localhost:${port}`);
  logger.log(`📚 Prueba los endpoints:`);
  logger.log(`   GET    http://localhost:${port}/users`);
  logger.log(`   GET    http://localhost:${port}/users/1`);
  logger.log(`   GET    http://localhost:${port}/users/999 (404)`);
  logger.log(`   POST   http://localhost:${port}/users`);
  logger.log(`   GET    http://localhost:${port}/users/test/slow (timeout)`);
  logger.log(`   GET    http://localhost:${port}/users/test/error (500)`);
}
bootstrap();
