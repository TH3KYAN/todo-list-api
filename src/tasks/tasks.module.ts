import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm'; // Importa esto
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { Task } from './entities/task.entity'; // Importa la entidad

@Module({
  imports: [TypeOrmModule.forFeature([Task])], // Añade esta línea
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}