import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Request } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery, ApiResponse, ApiBody } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';

@ApiTags('tasks')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @ApiOperation({ summary: 'Crear una nueva tarea' })
  @ApiResponse({ status: 201, description: 'Tarea creada exitosamente' })
  create(@Body() createTaskDto: any, @Request() req) {
    // req.user.sub contiene el ID del usuario extraído del JWT por el AuthGuard
    return this.tasksService.create(createTaskDto, req.user.sub);
  }

  @Get()
  @ApiOperation({ summary: 'Listar tareas con filtros opcionales' })
  @ApiQuery({ name: 'userId', required: false, description: 'Filtrar por ID de usuario asignado' })
  @ApiQuery({ name: 'status', required: false, description: 'Filtrar por estado (PENDIENTE, EN_PROGRESO, COMPLETADA)' })
  findAll(@Query('userId') userId?: string, @Query('status') status?: string) {
    return this.tasksService.findAll(userId ? +userId : undefined, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de una tarea, sus comentarios y categorías' })
  @ApiResponse({ status: 200, description: 'Retorna la tarea con objetos anidados de comentarios y categorías' })
  findOne(@Param('id') id: string) {
    return this.tasksService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar campos de una tarea' })
  update(@Param('id') id: string, @Body() updateTaskDto: any) {
    return this.tasksService.update(+id, updateTaskDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar una tarea permanentemente' })
  remove(@Param('id') id: string) {
    return this.tasksService.remove(+id);
  }

  @Post(':id/categories/:categoryId')
  @ApiOperation({ summary: 'Asociar una categoría existente a una tarea' })
  addCategory(@Param('id') id: string, @Param('categoryId') categoryId: string) {
    return this.tasksService.addCategoryToTask(+id, +categoryId);
  }

  @Get(':id/available-categories')
  @ApiOperation({ summary: 'PUNTO 7: Listar categorías que AÚN NO tiene la tarea' })
  getAvailable(@Param('id') id: string) {
    return this.tasksService.findAvailableCategories(+id);
  }

  @Delete('categories/:categoryId')
  @ApiOperation({ summary: 'PUNTO 8: Eliminar una categoría del sistema (Maestro)' })
  @ApiResponse({ status: 200, description: 'Categoría eliminada' })
  removeCategory(@Param('categoryId') categoryId: string) {
    return this.tasksService.removeCategory(+categoryId);
  }

  @Post(':id/comments')
  @ApiOperation({ summary: 'PUNTO 9: Agregar un comentario a la tarea' })
  @ApiBody({ 
    schema: { 
      type: 'object', 
      properties: { 
        content: { type: 'string', example: 'Este es un comentario de prueba' } 
      } 
    } 
  })
  addComment(@Param('id') id: string, @Body() body: { content: string }, @Request() req) {
    // Extraemos content del body y el ID del usuario del request
    return this.tasksService.addComment(+id, req.user.sub, body.content);
  }
}