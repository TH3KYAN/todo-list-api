import { Module, Global } from '@nestjs/common';
import { Pool } from 'pg';

@Global()
@Module({
  providers: [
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
  ],
  exports: ['DATABASE_CONNECTION'],
})
export class DatabaseModule {}