import { InputType, Field, Int, Float } from '@nestjs/graphql';
import { Min, Max, IsEnum } from 'class-validator';
import { Gender, ActivityLevel, Goal, ExperienceLevel, DietPreference } from '../../entities/enums';

@InputType()
export class UpdateUserMetricsInput {
  @Field(() => Int)
  @Min(13)
  @Max(100)
  age: number;

  @Field(() => Gender)
  @IsEnum(Gender)
  gender: Gender;

  @Field(() => Float)
  @Min(50)
  @Max(272)
  height: number; // cm — 50cm..272cm covers documented human extremes

  @Field(() => Float)
  @Min(2)
  @Max(650)
  weight: number; // kg

  @Field(() => ActivityLevel)
  @IsEnum(ActivityLevel)
  activityLevel: ActivityLevel;

  @Field(() => Goal)
  @IsEnum(Goal)
  goal: Goal;

  @Field(() => ExperienceLevel)
  @IsEnum(ExperienceLevel)
  experienceLevel: ExperienceLevel;

  @Field(() => DietPreference)
  @IsEnum(DietPreference)
  dietPreference: DietPreference;
}
