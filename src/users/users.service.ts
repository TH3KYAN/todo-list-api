import { Injectable, Inject, ConflictException, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @Inject('DATABASE_CONNECTION') private readonly db: any, // Inyección manual obligatoria
  ) {}

  async create(createUserDto: any) {
    const { email, password } = createUserDto;

    // 1. Verificar si el email ya existe (SQL Puro)
    const checkQuery = 'SELECT id FROM users WHERE email = $1';
    const checkResult = await this.db.query(checkQuery, [email]);
    
    if (checkResult.rows.length > 0) {
      throw new ConflictException('El correo electrónico ya está registrado');
    }

    // 2. Encriptar contraseña (Seguridad)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Insertar usuario (SQL Puro)
    const insertQuery = `
      INSERT INTO users (email, password) 
      VALUES ($1, $2) 
      RETURNING id, email;
    `;
    const result = await this.db.query(insertQuery, [email, hashedPassword]);
    
    return result.rows[0];
  }

  // Método vital para el Login
  async findByEmail(email: string) {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await this.db.query(query, [email]);
    return result.rows[0]; // Retorna el usuario o undefined
  }

  async findAll() {
    const result = await this.db.query('SELECT id, email FROM users');
    return result.rows;
  }

  async findOne(id: number) {
    const query = 'SELECT id, email FROM users WHERE id = $1';
    const result = await this.db.query(query, [id]);
    
    if (result.rows.length === 0) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    
    return result.rows[0];
  }

  async update(id: number, updateUserDto: any) {
    // Primero verificamos que existe
    await this.findOne(id);

    let { email, password } = updateUserDto;
    let query = 'UPDATE users SET ';
    const params: any[] = [];
    const sets: string[] = [];

    if (email) {
      params.push(email);
      sets.push(`email = $${params.length}`);
    }

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      params.push(hashedPassword);
      sets.push(`password = $${params.length}`);
    }

    if (params.length === 0) return this.findOne(id);

    params.push(id);
    query += sets.join(', ') + ` WHERE id = $${params.length} RETURNING id, email`;

    const result = await this.db.query(query, params);
    return result.rows[0];
  }

  async remove(id: number) {
    const result = await this.db.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
    
    if (result.rowCount === 0) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    
    return { message: 'Usuario eliminado con éxito' };
  }
}