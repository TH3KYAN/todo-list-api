import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiTags, ApiOperation, ApiProperty } from '@nestjs/swagger';

// Agregamos esta clase aquí arriba
class LoginDto {
  @ApiProperty({ example: 'demo@example.com' })
  email: string;

  @ApiProperty({ example: '123456' })
  password: string;
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login de usuario para obtener JWT' })
  @Post('login')
  // Cambiamos el tipo de Body a LoginDto
  signIn(@Body() signInDto: LoginDto) {
    return this.authService.signIn(signInDto.email, signInDto.password);
  }
}