import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Prefijo global: Todas tus rutas empezarán por /api (ej: /api/tasks)
  app.setGlobalPrefix('api');

  // 2. Validación Global Potenciada
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,            // Remueve propiedades que no estén en el DTO
    forbidNonWhitelisted: true, // Lanza error si envían datos extra no permitidos
    transform: true,            // Convierte automáticamente strings a números en los IDs
  }));

  // 3. Configuración de Swagger
  const config = new DocumentBuilder()
    .setTitle('UDO - Todo List API')
    .setDescription('Proyecto Final: Gestión de Tareas con SQL Puro (Cero ORM)')
    .setVersion('1.0')
    .addBearerAuth() // Activa el candado para JWT
    .build();

  const document = SwaggerModule.createDocument(app, config);
  // El acceso será en: http://localhost:3000/api/docs
  SwaggerModule.setup('api/docs', app, document); 

  await app.listen(3000);
  console.log(`🚀 Servidor listo en: http://localhost:3000/api/docs`);
}
bootstrap();