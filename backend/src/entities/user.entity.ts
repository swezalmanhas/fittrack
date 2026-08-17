import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToOne, OneToMany } from 'typeorm';
import { ObjectType, Field, Int } from '@nestjs/graphql';
import { UserMetrics } from './user-metrics.entity';
import { BmiRecord } from './bmi-record.entity';
import { ProgressLog } from './progress-log.entity';

@ObjectType()
@Entity('users')
export class User {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @Field()
  @Column({ length: 120 })
  name: string;

  @Field()
  @Column({ unique: true, length: 255 })
  email: string;

  // Never exposed via @Field — password_hash stays out of the GraphQL schema.
  @Column({ name: 'password_hash', length: 255 })
  passwordHash: string;

  @Field()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToOne(() => UserMetrics, (m) => m.user)
  metrics: UserMetrics;

  @OneToMany(() => BmiRecord, (b) => b.user)
  bmiHistory: BmiRecord[];

  @OneToMany(() => ProgressLog, (p) => p.user)
  progressLogs: ProgressLog[];
}
