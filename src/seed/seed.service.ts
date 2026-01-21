import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Task } from '../tasks/entities/task.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SeedService {
  constructor(
    @InjectRepository(User) private userRepository: Repository<User>,
    @InjectRepository(Task) private taskRepository: Repository<Task>,
  ) {}

  async runSeed() {
    // 1. Limpiar base de datos usando QueryBuilder para evitar el error de "Empty criteria"
    await this.taskRepository.createQueryBuilder().delete().execute();
    await this.userRepository.createQueryBuilder().delete().execute();

    // 2. Crear usuario admin
    const passwordHash = await bcrypt.hash('admin123', 10);
    const admin = this.userRepository.create({
      email: 'admin@demo.com',
      password: passwordHash,
    });
    const savedUser = await this.userRepository.save(admin);

    // 3. Crear tareas automáticas vinculadas al usuario creado
    const tareas = [
      { title: 'Aprender NestJS', isCompleted: true, user: savedUser },
      { title: 'Configurar PostgreSQL', isCompleted: true, user: savedUser },
      { title: 'Presentar el proyecto final', isCompleted: false, user: savedUser },
    ];
    
    await this.taskRepository.save(tareas);

    return { 
      message: 'Seed ejecutado con éxito',
      user: 'admin@demo.com',
      password: 'admin123' 
    };
  }
}