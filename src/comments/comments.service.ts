import { Injectable, Inject, BadRequestException } from '@nestjs/common';

@Injectable()
export class CommentsService {
  constructor(
    @Inject('DATABASE_CONNECTION') private db: any, // Conexión nativa a Postgres
  ) {}

  async create(taskId: number, userId: number, content: string) {
    if (!content || content.trim().length === 0) {
      throw new BadRequestException('El comentario no puede estar vacío');
    }

    const query = `
      INSERT INTO comments (task_id, user_id, content) 
      VALUES ($1, $2, $3) 
      RETURNING *;
    `;
    
    // La fecha 'created_at' se genera sola en la DB por el DEFAULT CURRENT_TIMESTAMP
    const result = await this.db.query(query, [taskId, userId, content]);
    return result.rows[0];
  }

  async findByTask(taskId: number) {
    const query = `
      SELECT c.*, u.email as user_email 
      FROM comments c 
      JOIN users u ON c.user_id = u.id 
      WHERE c.task_id = $1 
      ORDER BY c.created_at DESC;
    `;
    const result = await this.db.query(query, [taskId]);
    return result.rows;
  }
}