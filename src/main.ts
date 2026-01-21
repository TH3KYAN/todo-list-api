import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'; // Asegúrate de que esto esté

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // --- CONFIGURACIÓN DE SWAGGER ---
  const config = new DocumentBuilder()
    .setTitle('Todo List API')
    .setDescription('Documentación de mi proyecto NestJS')
    .setVersion('1.0')
    .addBearerAuth() // Esto es para cuando hagamos el Login
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document); 
  // --------------------------------

  app.useGlobalPipes(new ValidationPipe());
  await app.listen(3000);
}
bootstrap();