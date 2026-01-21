import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async signIn(email: string, pass: string): Promise<any> {
    // 1. Buscamos al usuario por su correo
    const user = await this.usersService.findByEmail(email);
    
    // 2. Si el usuario existe, comparamos la contraseña encriptada
    if (user && await bcrypt.compare(pass, user.password)) {
      const payload = { sub: user.id, email: user.email };
      
      // 3. Devolvemos el token de acceso
      return {
        access_token: await this.jwtService.signAsync(payload),
      };
    }
    
    // 4. Si algo falla, lanzamos error de no autorizado
    throw new UnauthorizedException('Correo o contraseña incorrectos');
  }
}