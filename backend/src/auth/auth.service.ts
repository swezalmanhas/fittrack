import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from '../entities';
import { RegisterInput, LoginInput, AuthPayload } from './dto/auth.dto';

const SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  private sign(user: User): string {
    return this.jwt.sign({ sub: user.id, email: user.email });
  }

  async register(input: RegisterInput): Promise<AuthPayload> {
    const existing = await this.users.findOne({ where: { email: input.email } });
    if (existing) throw new ConflictException('Email already registered');

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = await this.users.save(
      this.users.create({ name: input.name, email: input.email, passwordHash }),
    );

    return { accessToken: this.sign(user), user };
  }

  async login(input: LoginInput): Promise<AuthPayload> {
    const user = await this.users.findOne({ where: { email: input.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const matches = await bcrypt.compare(input.password, user.passwordHash);
    if (!matches) throw new UnauthorizedException('Invalid credentials');

    return { accessToken: this.sign(user), user };
  }
}
