import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm'; // Importa esto
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity'; // Importa tu entidad

@Module({
  imports: [TypeOrmModule.forFeature([User])], // Registra la entidad aquí
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService], // Exportalo para que AuthModule pueda usarlo
})
export class UsersModule {}