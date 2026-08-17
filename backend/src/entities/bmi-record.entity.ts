import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ObjectType, Field, Int, Float, registerEnumType } from '@nestjs/graphql';
import { User } from './user.entity';
import { BmiCategory } from './enums';

registerEnumType(BmiCategory, { name: 'BmiCategory' });

@ObjectType()
@Entity('bmi_history')
export class BmiRecord {
  @Field(() => Int)
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Field(() => Float)
  @Column({ name: 'bmi_value', type: 'decimal', precision: 5, scale: 2 })
  bmiValue: number;

  @Field(() => BmiCategory)
  @Column({ type: 'enum', enum: BmiCategory })
  category: BmiCategory;

  @Field()
  @CreateDateColumn({ name: 'recorded_at' })
  recordedAt: Date;

  @ManyToOne(() => User, (u) => u.bmiHistory)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
