import { 
  Body, 
  Controller, 
  Post, 
  HttpCode, 
  HttpStatus, 
  UseGuards, 
  Req 
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

// Data Transfer Object (DTO) para validación de entrada
class AuthDto {
  @IsEmail({}, { message: 'El formato del correo es inválido' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  password: string;
}

@ApiTags('auth') // Agrupa estos endpoints bajo la sección "auth" en Swagger
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Registrar un nuevo usuario' })
  @ApiResponse({ status: 201, description: 'Usuario creado exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos inválidos' })
  register(@Body() authDto: AuthDto) {
    return this.authService.register(authDto.email, authDto.password);
  }

  @HttpCode(HttpStatus.OK)
  @Post('login')
  @ApiOperation({ summary: 'Iniciar sesión y obtener token JWT' })
  @ApiResponse({ status: 200, description: 'Login exitoso' })
  @ApiResponse({ status: 401, description: 'Credenciales incorrectas' })
  login(@Body() authDto: AuthDto) {
    return this.authService.login(authDto.email, authDto.password);
  }

  @HttpCode(HttpStatus.OK)
  @Post('logout')
  @ApiOperation({ summary: 'Cerrar sesión (Invalidar sesión en el cliente)' })
  @ApiResponse({ status: 200, description: 'Sesión cerrada exitosamente' })
  // Opcional: Descomenta la siguiente línea si ya tienes configurado JWT Guard
  // @UseGuards(JwtAuthGuard) 
  // @ApiBearerAuth()
  logout() {
    // En JWT, el logout es principalmente responsabilidad del cliente (borrar el token).
    // Aquí podrías añadir lógica para poner el token en una lista negra si fuera necesario.
    return { 
      statusCode: HttpStatus.OK,
      message: 'Sesión cerrada exitosamente. Por favor, elimine el token del cliente.' 
    };
  }
}