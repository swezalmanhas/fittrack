import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from '../entities';
import {
  RegisterInput,
  LoginInput,
  AuthPayload,
  UpdateAccountInput,
  ChangePasswordInput,
} from './dto/auth.dto';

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

  async updateAccount(userId: number, input: UpdateAccountInput): Promise<User> {
    if (input.email) {
      const existing = await this.users.findOne({ where: { email: input.email } });
      if (existing && existing.id !== userId) throw new ConflictException('Email already registered');
    }
    await this.users.update(userId, { name: input.name, email: input.email });
    const updated = await this.users.findOne({ where: { id: userId } });
    if (!updated) throw new NotFoundException('User not found');
    return updated;
  }

  async changePassword(userId: number, input: ChangePasswordInput): Promise<boolean> {
    const user = await this.users.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const matches = await bcrypt.compare(input.currentPassword, user.passwordHash);
    if (!matches) throw new UnauthorizedException('Current password is incorrect');

    const passwordHash = await bcrypt.hash(input.newPassword, SALT_ROUNDS);
    await this.users.update(userId, { passwordHash });
    return true;
  }
}
