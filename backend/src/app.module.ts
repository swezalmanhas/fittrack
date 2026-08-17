import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';

import { User, UserMetrics, BmiRecord, Exercise, WorkoutPlan, Meal, DietPlan, ProgressLog } from './entities';
import { AuthModule } from './auth/auth.module';
import { MetricsModule } from './metrics/metrics.module';
import { WorkoutModule } from './workout/workout.module';
import { DietModule } from './diet/diet.module';
import { ProgressModule } from './progress/progress.module';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 3306,
      username: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'fitness_app',
      entities: [User, UserMetrics, BmiRecord, Exercise, WorkoutPlan, Meal, DietPlan, ProgressLog],
      synchronize: process.env.NODE_ENV !== 'production', // dev convenience; use migrations in prod
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'schema.gql'),
      sortSchema: true,
      context: ({ req }) => ({ req }),
    }),
    AuthModule,
    MetricsModule,
    WorkoutModule,
    DietModule,
    ProgressModule,
    DashboardModule,
  ],
})
export class AppModule {}
