import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn, OneToOne, JoinColumn } from 'typeorm';
import { ObjectType, Field, Int, Float, registerEnumType } from '@nestjs/graphql';
import { User } from './user.entity';
import { Gender, ActivityLevel, Goal, ExperienceLevel, DietPreference } from './enums';

registerEnumType(Gender, { name: 'Gender' });
registerEnumType(ActivityLevel, { name: 'ActivityLevel' });
registerEnumType(Goal, { name: 'Goal' });
registerEnumType(ExperienceLevel, { name: 'ExperienceLevel' });
registerEnumType(DietPreference, { name: 'DietPreference' });

@ObjectType()
@Entity('user_metrics')
export class UserMetrics {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Field(() => Int)
  @Column({ type: 'tinyint', unsigned: true })
  age: number;

  @Field(() => Gender)
  @Column({ type: 'enum', enum: Gender })
  gender: Gender;

  @Field(() => Float)
  @Column({ type: 'decimal', precision: 5, scale: 2 })
  height: number; // cm

  @Field(() => Float)
  @Column({ type: 'decimal', precision: 5, scale: 2 })
  weight: number; // kg

  @Field(() => ActivityLevel)
  @Column({ name: 'activity_level', type: 'enum', enum: ActivityLevel })
  activityLevel: ActivityLevel;

  @Field(() => Goal)
  @Column({ type: 'enum', enum: Goal })
  goal: Goal;

  @Field(() => ExperienceLevel)
  @Column({ name: 'experience_level', type: 'enum', enum: ExperienceLevel })
  experienceLevel: ExperienceLevel;

  // Defaults to NON_VEG (no filtering) so existing rows and the previous
  // diet-generation behavior are unaffected until a user opts into VEG.
  @Field(() => DietPreference)
  @Column({
    name: 'diet_preference',
    type: 'enum',
    enum: DietPreference,
    default: DietPreference.NON_VEG,
  })
  dietPreference: DietPreference;

  @Field()
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToOne(() => User, (u) => u.metrics)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
