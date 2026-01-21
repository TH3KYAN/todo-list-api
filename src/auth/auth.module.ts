import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module'; // Importante importar el MÓDULO, no el servicio
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    UsersModule, // <--- Aquí es donde le permites a Auth acceder a lo que UsersModule exporta
    JwtModule.register({
      global: true,
      secret: 'MI_SEMILLA_SECRETA', // Cambia esto por algo seguro luego
      signOptions: { expiresIn: '1h' },
    }),
  ],
  providers: [AuthService],
  controllers: [AuthController],
})
export class AuthModule {}