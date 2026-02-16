import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class TasksService {
  constructor(@Inject('DATABASE_CONNECTION') private db: Pool) {}

  // 1. Crear Tarea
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

  // 2 y 3. Listar Tareas (con filtros opcionales de usuario y estado)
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

  // 4. Obtener detalle de una tarea (Incluye comentarios y categorías asociadas)
  // Requisito: Debe contener un objeto con comentarios y otro con categorías
  async findOne(id: number) {
    // 1. Buscamos la tarea base
    const taskResult = await this.db.query('SELECT * FROM tasks WHERE id = $1', [id]);
    const task = taskResult.rows[0];
    
    if (!task) throw new NotFoundException('Tarea no encontrada');

    // 2. Buscamos sus comentarios
    const commentsQuery = `
      SELECT id, content, created_at, user_id 
      FROM comments 
      WHERE task_id = $1 
      ORDER BY created_at DESC
    `;
    const comments = await this.db.query(commentsQuery, [id]);

    // 3. Buscamos sus categorías asociadas a través de la tabla intermedia
    const categoriesQuery = `
      SELECT c.* FROM categories c 
      JOIN task_categories tc ON c.id = tc.category_id 
      WHERE tc.task_id = $1
    `;
    const categories = await this.db.query(categoriesQuery, [id]);

    // Retornamos la tarea con los arreglos de objetos solicitados
    return { 
      ...task, 
      comments: comments.rows, 
      categories: categories.rows 
    };
  }

  // 5. Actualizar Tarea
  async update(id: number, updateTaskDto: any) {
    // Evitamos actualizar campos sensibles como el creador o el ID
    const { id: _, created_by: __, ...updateData } = updateTaskDto;
    const fields = Object.keys(updateData);
    
    if (fields.length === 0) return this.findOne(id);

    const setClause = fields.map((f, i) => `${f} = $${i + 2}`).join(', ');
    const query = `UPDATE tasks SET ${setClause} WHERE id = $1 RETURNING *;`;
    const result = await this.db.query(query, [id, ...Object.values(updateData)]);
    
    if (result.rowCount === 0) throw new NotFoundException('Tarea no encontrada para actualizar');
    return result.rows[0];
  }

  // 6. Eliminar Tarea
  async remove(id: number) {
    const result = await this.db.query('DELETE FROM tasks WHERE id = $1', [id]);
    if (result.rowCount === 0) throw new NotFoundException('La tarea no existe');
    return { message: 'Tarea eliminada exitosamente' };
  }

  // 7. Asociar Categoría a Tarea
  async addCategoryToTask(taskId: number, categoryId: number) {
    // Verificamos si la categoría existe
    const catCheck = await this.db.query('SELECT id FROM categories WHERE id = $1', [categoryId]);
    if (catCheck.rowCount === 0) throw new NotFoundException('La categoría no existe');

    // Insertamos en la tabla intermedia (ON CONFLICT evita duplicados)
    await this.db.query(
      'INSERT INTO task_categories (task_id, category_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', 
      [taskId, categoryId]
    );
    return { message: 'Categoría asociada a la tarea correctamente' };
  }

  // 8. Listar categorías DISPONIBLES (Las que NO están asociadas a esta tarea aún)
  async findAvailableCategories(taskId: number) {
    const taskCheck = await this.db.query('SELECT id FROM tasks WHERE id = $1', [taskId]);
    if (taskCheck.rowCount === 0) throw new NotFoundException('Tarea no encontrada');

    const query = `
      SELECT * FROM categories 
      WHERE id NOT IN (
        SELECT category_id FROM task_categories WHERE task_id = $1
      )
      ORDER BY name ASC;
    `;
    const result = await this.db.query(query, [taskId]);
    return result.rows;
  }

  // 9. Eliminar una Categoría (Maestro de categorías)
  async removeCategory(id: number) {
    const result = await this.db.query('DELETE FROM categories WHERE id = $1', [id]);
    if (result.rowCount === 0) throw new NotFoundException('Categoría no encontrada');
    return { message: 'Categoría eliminada del sistema' };
  }

  // 10. Agregar Comentario a una Tarea
  async addComment(taskId: number, userId: number, content: string) {
    if (!content || content.trim() === '') {
      throw new BadRequestException('El contenido del comentario es obligatorio');
    }

    // Verificamos que la tarea exista antes de comentar
    const taskCheck = await this.db.query('SELECT id FROM tasks WHERE id = $1', [taskId]);
    if (taskCheck.rowCount === 0) throw new NotFoundException('No puedes comentar una tarea que no existe');

    const query = 'INSERT INTO comments (task_id, user_id, content) VALUES ($1, $2, $3) RETURNING *';
    const result = await this.db.query(query, [taskId, userId, content]);
    return result.rows[0];
  }
}