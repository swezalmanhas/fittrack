import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ObjectType, Field, Int } from '@nestjs/graphql';
import { User } from './user.entity';
import { Exercise } from './exercise.entity';
import { MuscleGroup } from './enums';

@ObjectType()
@Entity('workout_plans')
export class WorkoutPlan {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Field(() => Int)
  @Column({ type: 'tinyint', unsigned: true })
  day: number;

  @Field(() => MuscleGroup)
  @Column({ name: 'muscle_group', type: 'enum', enum: MuscleGroup })
  muscleGroup: MuscleGroup;

  @Column({ name: 'exercise_id' })
  exerciseId: number;

  @Field(() => Int)
  @Column({ type: 'tinyint', unsigned: true })
  sets: number;

  @Field()
  @Column({ length: 20 })
  reps: string;

  @Field()
  @CreateDateColumn({ name: 'generated_at' })
  generatedAt: Date;

  @Field(() => Exercise)
  @ManyToOne(() => Exercise)
  @JoinColumn({ name: 'exercise_id' })
  exercise: Exercise;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
