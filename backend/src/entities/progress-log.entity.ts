import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { ObjectType, Field, Int, Float } from '@nestjs/graphql';
import { User } from './user.entity';

@ObjectType()
@Entity('progress_logs')
export class ProgressLog {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Field(() => Float)
  @Column({ type: 'decimal', precision: 5, scale: 2 })
  weight: number;

  // Stored as a MySQL DATE column, which mysql2 returns as a plain
  // "YYYY-MM-DD" string (not a Date) — GraphQLISODateTime's scalar
  // rejects a date-only string and serializes to null, so this is a
  // plain String field rather than a DateTime scalar.
  @Field()
  @Column({ type: 'date' })
  date: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
