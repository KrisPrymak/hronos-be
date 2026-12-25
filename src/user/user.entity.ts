import {
  Column,
  PrimaryGeneratedColumn,
  Entity,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Department } from '../department/department.entity';
import { Position } from '../position/position.entity';
import { Role } from './role.enum';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @DeleteDateColumn()
  archivedAt: Date | null;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ select: false, nullable: true }) // nullable: true чтобы старые записи не сломались сразу
  password?: string;

  @Column({ type: 'varchar', nullable: true, select: false })
  resetPasswordToken: string | null;

  @Column({ type: 'timestamp', nullable: true, select: false })
  resetPasswordExpires: Date | null;

  @ManyToOne(() => Position, (position) => position.users, {
    nullable: false,
  })
  @JoinColumn({ name: 'positionId' })
  position: Position;

  @Column()
  positionId: number;

  @Column({ nullable: true })
  photo: string;

  @Column({ type: 'bytea', nullable: true, select: false })
  avatarBytes?: Buffer;

  @Column({ type: 'varchar', nullable: true, select: false })
  avatarMime?: string;

  @ManyToOne(() => Department, (department) => department.users, {
    nullable: false,
  })
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @Column()
  departmentId: number;

  @Column({
    type: 'enum',
    enum: Role,
    default: Role.USER,
  })
  role: Role;
}
