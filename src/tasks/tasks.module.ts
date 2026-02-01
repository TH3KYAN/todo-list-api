import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';

@Module({
  imports: [], // Añade esta línea
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}