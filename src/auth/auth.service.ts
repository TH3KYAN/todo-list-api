import { Injectable, UnauthorizedException, BadRequestException, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @Inject('DATABASE_CONNECTION') private db: Pool,
    private jwtService: JwtService,
  ) {}

  async register(email: string, pass: string) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(pass, salt);
    try {
      const query = 'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email';
      const result = await this.db.query(query, [email, hashedPassword]);
      return result.rows[0];
    } catch (error) {
      throw new BadRequestException('El usuario ya existe');
    }
  }

  async login(email: string, pass: string) {
    const result = await this.db.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(pass, user.password))) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    const payload = { sub: user.id, email: user.email };
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}