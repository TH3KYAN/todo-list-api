import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { User } from '../../users/entities/user.entity'; // Importa User

@Entity()
export class Task {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ default: false })
  isCompleted: boolean;

  // ESTO ES LO QUE FALTA:
  @ManyToOne(() => User, (user) => user.tasks)
  user: User; 
}