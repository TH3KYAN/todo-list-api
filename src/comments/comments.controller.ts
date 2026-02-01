import { Controller, Post, Body, Param, UseGuards, Request, Get } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { AuthGuard } from '../auth/auth.guard'; // Ajusta la ruta si es necesario
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('comments')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('tasks/:taskId/comments') // Ruta anidada para mejor orden
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @ApiOperation({ summary: 'Agregar comentario a una tarea (Punto 9)' })
  create(
    @Param('taskId') taskId: string,
    @Body('content') content: string,
    @Request() req,
  ) {
    // REQUERIMIENTO: El usuario se extrae del token (sub)
    return this.commentsService.create(+taskId, req.user.sub, content);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener comentarios de una tarea' })
  findAll(@Param('taskId') taskId: string) {
    return this.commentsService.findByTask(+taskId);
  }
}