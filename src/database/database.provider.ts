import { Pool } from 'pg';

export const databaseProviders = [
  {
    provide: 'DATABASE_CONNECTION',
    useValue: new Pool({
      user: 'postgres',
      host: 'localhost',
      database: 'todo_list',  
      password: 'MANUEL10', 
      port: 5432,
    }),
  },
];