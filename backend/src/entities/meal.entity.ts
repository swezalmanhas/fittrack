import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { ObjectType, Field, Int, registerEnumType } from '@nestjs/graphql';
import { MealType } from './enums';

registerEnumType(MealType, { name: 'MealType' });

@ObjectType()
@Entity('meals')
export class Meal {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @Field()
  @Column({ length: 150 })
  name: string;

  @Field(() => Int)
  @Column({ type: 'smallint', unsigned: true })
  calories: number;

  @Field(() => Int)
  @Column({ type: 'smallint', unsigned: true })
  protein: number;

  @Field(() => Int)
  @Column({ type: 'smallint', unsigned: true })
  carbs: number;

  @Field(() => Int)
  @Column({ type: 'smallint', unsigned: true })
  fats: number;

  @Field(() => MealType)
  @Column({ name: 'meal_type', type: 'enum', enum: MealType })
  mealType: MealType;

  @Field()
  @Column({ name: 'is_vegetarian', type: 'boolean', default: false })
  isVegetarian: boolean;
}
