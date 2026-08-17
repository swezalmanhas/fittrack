import { InputType, Field } from '@nestjs/graphql';
import { IsEnum, IsOptional } from 'class-validator';
import { MuscleGroup, Equipment, Difficulty } from '../../entities/enums';

@InputType()
export class ExerciseFilterInput {
  @Field(() => MuscleGroup, { nullable: true })
  @IsOptional()
  @IsEnum(MuscleGroup)
  muscleGroup?: MuscleGroup;

  @Field(() => Equipment, { nullable: true })
  @IsOptional()
  @IsEnum(Equipment)
  equipment?: Equipment;

  @Field(() => Difficulty, { nullable: true })
  @IsOptional()
  @IsEnum(Difficulty)
  difficulty?: Difficulty;
}
