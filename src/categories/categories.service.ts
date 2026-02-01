import { Injectable, Inject, NotFoundException } from '@nestjs/common';

@Injectable()
export class CategoriesService {
  constructor(@Inject('DATABASE_CONNECTION') private db: any) {}

  // Punto 1: Crear categoría (Nombre, Descripción, Color Hex)
  async create(createCategoryDto: any) {
    const { name, description, color } = createCategoryDto;
    const query = `
      INSERT INTO categories (name, description, color) 
      VALUES ($1, $2, $3) RETURNING *;
    `;
    const result = await this.db.query(query, [name, description, color]);
    return result.rows[0];
  }

  async findAll() {
    const result = await this.db.query('SELECT * FROM categories');
    return result.rows;
  }

  // Punto 8: Borrar categoría (CASCADE configurado en init.sql)
  async remove(id: number) {
    const result = await this.db.query('DELETE FROM categories WHERE id = $1 RETURNING *;', [id]);
    if (result.rowCount === 0) throw new NotFoundException('Categoría no encontrada');
    return { message: 'Categoría eliminada y desvinculada de las tareas (CASCADE)' };
  }
}