import { InputType, Field, Float } from '@nestjs/graphql';
import { Min, Max, IsDateString } from 'class-validator';

@InputType()
export class LogProgressInput {
  @Field(() => Float)
  @Min(2)
  @Max(650)
  weight: number;

  @Field()
  @IsDateString()
  date: string; // ISO date, e.g. "2026-08-16"
}
