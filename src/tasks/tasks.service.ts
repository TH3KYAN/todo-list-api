import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';

@Injectable()
export class TasksService {
  constructor(@Inject('DATABASE_CONNECTION') private db: any) {}

  async create(createTaskDto: any, creatorId: number) {
    const { name, description, story_points, deadline, assigned_to } = createTaskDto;

    if (story_points < 0) {
      throw new BadRequestException('Los story points no pueden ser menores a 0');
    }

    const query = `
      INSERT INTO tasks (name, description, story_points, status, deadline, created_by, assigned_to)
      VALUES ($1, $2, $3, 'PENDIENTE', $4, $5, $6) RETURNING *;
    `;
    const result = await this.db.query(query, [name, description, story_points, deadline, creatorId, assigned_to]);
    return result.rows[0];
  }

  async findAll(userId?: number, status?: string) {
    let query = 'SELECT * FROM tasks WHERE 1=1';
    const params: any[] = [];

    if (userId) {
      params.push(userId);
      query += ` AND assigned_to = $${params.length}`;
    }
    if (status) {
      params.push(status);
      query += ` AND status = $${params.length}`;
    }

    const result = await this.db.query(query, params);
    return result.rows;
  }

  async findOne(id: number) {
    const taskResult = await this.db.query('SELECT * FROM tasks WHERE id = $1', [id]);
    const task = taskResult.rows[0];
    if (!task) throw new NotFoundException('Tarea no encontrada');

    const comments = await this.db.query('SELECT * FROM comments WHERE task_id = $1', [id]);
    const categories = await this.db.query(
      'SELECT c.* FROM categories c JOIN task_categories tc ON c.id = tc.category_id WHERE tc.task_id = $1', [id]
    );

    return { ...task, comments: comments.rows, categories: categories.rows };
  }

  async update(id: number, updateTaskDto: any) {
    const { id: _, created_by: __, ...updateData } = updateTaskDto;
    const fields = Object.keys(updateData);
    if (fields.length === 0) return this.findOne(id);

    const setClause = fields.map((f, i) => `${f} = $${i + 2}`).join(', ');
    const query = `UPDATE tasks SET ${setClause} WHERE id = $1 RETURNING *;`;
    const result = await this.db.query(query, [id, ...Object.values(updateData)]);
    return result.rows[0];
  }

  async remove(id: number) {
    await this.db.query('DELETE FROM tasks WHERE id = $1', [id]);
    return { message: 'Eliminada' };
  }

  async addCategoryToTask(taskId: number, categoryId: number) {
    await this.db.query('INSERT INTO task_categories (task_id, category_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [taskId, categoryId]);
    return { message: 'Categoría asociada' };
  }

  async findAvailableCategories(taskId: number) {
    const query = `SELECT * FROM categories WHERE id NOT IN (SELECT category_id FROM task_categories WHERE task_id = $1)`;
    const result = await this.db.query(query, [taskId]);
    return result.rows;
  }

  async addComment(taskId: number, userId: number, content: string) {
    const query = 'INSERT INTO comments (task_id, user_id, content) VALUES ($1, $2, $3) RETURNING *';
    const result = await this.db.query(query, [taskId, userId, content]);
    return result.rows[0];
  }
}