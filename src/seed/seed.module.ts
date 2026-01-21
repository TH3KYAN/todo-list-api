import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedService } from './seed.service';
import { SeedController } from './seed.controller';
import { User } from '../users/entities/user.entity';
import { Task } from '../tasks/entities/task.entity';

@Module({
  imports: [
    // Importamos las entidades para que el Seed pueda escribir en ellas
    TypeOrmModule.forFeature([User, Task]),
  ],
  controllers: [SeedController],
  providers: [SeedService],
})
export class SeedModule {}