import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';

@Module({
  imports: [], // Registra la entidad aquí
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService], // Exportalo para que AuthModule pueda usarlo
})
export class UsersModule {}