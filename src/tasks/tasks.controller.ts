import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Request } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';

@ApiTags('tasks')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(@Body() createTaskDto: any, @Request() req) {
    return this.tasksService.create(createTaskDto, req.user.sub);
  }

  @Get()
  @ApiQuery({ name: 'userId', required: false })
  @ApiQuery({ name: 'status', required: false })
  findAll(@Query('userId') userId?: string, @Query('status') status?: string) {
    return this.tasksService.findAll(userId ? +userId : undefined, status);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tasksService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTaskDto: any) {
    return this.tasksService.update(+id, updateTaskDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tasksService.remove(+id);
  }

  @Post(':id/categories/:categoryId')
  addCategory(@Param('id') id: string, @Param('categoryId') categoryId: string) {
    return this.tasksService.addCategoryToTask(+id, +categoryId);
  }

  @Get(':id/available-categories')
  getAvailable(@Param('id') id: string) {
    return this.tasksService.findAvailableCategories(+id);
  }

  @Post(':id/comments')
  addComment(@Param('id') id: string, @Body('content') content: string, @Request() req) {
    return this.tasksService.addComment(+id, req.user.sub, content);
  }
}