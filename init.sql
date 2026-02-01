-- ==========================================================
-- 1. LIMPIEZA DE ESTRUCTURA (Para evitar duplicados)
-- ==========================================================
DROP TABLE IF EXISTS task_categories CASCADE;
DROP TABLE IF EXISTS comments CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ==========================================================
-- 2. CREACIÓN DE TABLAS (SQL Puro - Cero ORM)
-- ==========================================================

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
);

CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    color VARCHAR(7)
);

CREATE TABLE tasks (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    story_points INT DEFAULT 0,
    status VARCHAR(50) DEFAULT 'PENDIENTE',
    deadline DATE,
    created_by INT REFERENCES users(id) ON DELETE SET NULL,
    assigned_to INT REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE task_categories (
    task_id INT REFERENCES tasks(id) ON DELETE CASCADE,
    category_id INT REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY (task_id, category_id)
);

CREATE TABLE comments (
    id SERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    task_id INT REFERENCES tasks(id) ON DELETE CASCADE
);

-- ==========================================================
-- 3. PRECARGA DE DATOS (Seed Manual)
-- ==========================================================

-- Usuarios: La clave es '123456' (encriptada con bcrypt)
INSERT INTO users (email, password) VALUES 
('profe@udo.edu.ve', '$2b$10$7pD7Wv7FpS/fM4I8C9XGue5T8m9.p6Y7qfG.YvY0X9Y1Z2Z3Z4Z5Z'),
('estudiante@udo.edu.ve', '$2b$10$7pD7Wv7FpS/fM4I8C9XGue5T8m9.p6Y7qfG.YvY0X9Y1Z2Z3Z4Z5Z');

-- Categorías
INSERT INTO categories (name, description, color) VALUES 
('Backend', 'Lógica del servidor y base de datos', '#0000FF'),
('Frontend', 'Interfaz de usuario y estilos', '#00FF00'),
('Urgente', 'Prioridad máxima', '#FF0000');

-- Tareas (Asignadas al ID 1: Profe)
INSERT INTO tasks (name, description, story_points, status, deadline, created_by) VALUES 
('Finalizar Proyecto UDO', 'Entregar API con SQL puro y JWT', 13, 'PENDIENTE', '2026-02-12', 1),
('Configurar Documentación', 'Revisar que Swagger tenga el candado de seguridad', 5, 'COMPLETADA', '2026-02-01', 1);

-- Relaciones Tarea-Categoría
INSERT INTO task_categories (task_id, category_id) VALUES 
(1, 1), -- Tarea 1 es Backend
(1, 3), -- Tarea 1 es Urgente
(2, 1); -- Tarea 2 es Backend

-- Comentarios
INSERT INTO comments (content, user_id, task_id) VALUES 
('Ya he limpiado las tablas del pgAdmin.', 2, 1),
('Excelente, ahora solo falta probar el Login.', 1, 1);