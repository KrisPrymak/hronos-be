import {
  Column,
  PrimaryGeneratedColumn,
  Entity,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Department } from '../department/department.entity';
import { Position } from '../position/position.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @ManyToOne(() => Position, (position) => position.users, {
    nullable: false,
  })
  @JoinColumn({ name: 'positionId' })
  position: Position;

  @Column()
  positionId: number;

  @Column({ nullable: true })
  photo: string;

  @ManyToOne(() => Department, (department) => department.users, {
    nullable: false,
  })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column()
  departmentId: number;
}
