import { InputType, Field, Int } from '@nestjs/graphql';
import { IsBoolean, IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { MealType } from '../../entities/enums';

@InputType()
export class MealFilterInput {
  @Field(() => MealType, { nullable: true })
  @IsOptional()
  @IsEnum(MealType)
  mealType?: MealType;

  @Field({ nullable: true })
  @IsOptional()
  @IsBoolean()
  isVegetarian?: boolean;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  maxCalories?: number;
}
