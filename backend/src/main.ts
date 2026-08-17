// Must run before AppModule (and its nested modules, e.g. AuthModule's
// JwtModule.register) is imported below — otherwise process.env.JWT_SECRET
// is still undefined when that module's static config is evaluated,
// causing tokens to be signed with a different secret than the one
// JwtStrategy verifies against at runtime.
import 'dotenv/config';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));

  const port = process.env.PORT || 4000;
  await app.listen(port);
  console.log(`GraphQL API ready at http://localhost:${port}/graphql`);
}

bootstrap();
