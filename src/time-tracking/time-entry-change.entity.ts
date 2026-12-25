import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export type TimeEntrySnapshot = { date: string; hours: number; projectId: number };

@Entity()
export class TimeEntryChange {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column()
  entryId: number;

  @Column()
  actorId: number;

  @Column({ type: 'varchar' })
  action: 'create' | 'update' | 'delete';

  @Column({ type: 'jsonb', nullable: true })
  before: TimeEntrySnapshot | null;

  @Column({ type: 'jsonb', nullable: true })
  after: TimeEntrySnapshot | null;

  @CreateDateColumn()
  createdAt: Date;
}
