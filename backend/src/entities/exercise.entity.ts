import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { ObjectType, Field, Int, registerEnumType } from '@nestjs/graphql';
import { MuscleGroup, Difficulty, Equipment } from './enums';

registerEnumType(MuscleGroup, { name: 'MuscleGroup' });
registerEnumType(Difficulty, { name: 'Difficulty' });
registerEnumType(Equipment, { name: 'Equipment' });

@ObjectType()
@Entity('exercises')
export class Exercise {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @Field()
  @Column({ length: 150 })
  name: string;

  @Field(() => MuscleGroup)
  @Column({ name: 'muscle_group', type: 'enum', enum: MuscleGroup })
  muscleGroup: MuscleGroup;

  @Field(() => Difficulty)
  @Column({ type: 'enum', enum: Difficulty })
  difficulty: Difficulty;

  @Field(() => Equipment)
  @Column({ type: 'enum', enum: Equipment })
  equipment: Equipment;

  @Field()
  @Column({ type: 'text' })
  instructions: string;
}
