import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ObjectType, Field, Int, Float } from '@nestjs/graphql';
import { User } from './user.entity';
import { Meal } from './meal.entity';

@ObjectType()
@Entity('diet_plans')
export class DietPlan {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ name: 'meal_id' })
  mealId: number;

  @Field(() => Float)
  @Column({ type: 'decimal', precision: 4, scale: 2, default: 1.0 })
  quantity: number;

  @Field(() => Int)
  @Column({ type: 'tinyint', unsigned: true })
  day: number;

  @Field()
  @CreateDateColumn({ name: 'generated_at' })
  generatedAt: Date;

  @Field(() => Meal)
  @ManyToOne(() => Meal)
  @JoinColumn({ name: 'meal_id' })
  meal: Meal;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
