import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  RegisterInput,
  LoginInput,
  AuthPayload,
  UpdateAccountInput,
  ChangePasswordInput,
} from './dto/auth.dto';
import { User } from '../entities';
import { GqlAuthGuard } from '../common/gql-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => AuthPayload)
  register(@Args('input') input: RegisterInput): Promise<AuthPayload> {
    return this.authService.register(input);
  }

  @Mutation(() => AuthPayload)
  login(@Args('input') input: LoginInput): Promise<AuthPayload> {
    return this.authService.login(input);
  }

  @Mutation(() => User)
  @UseGuards(GqlAuthGuard)
  updateAccount(@CurrentUser() user: User, @Args('input') input: UpdateAccountInput): Promise<User> {
    return this.authService.updateAccount(user.id, input);
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  changePassword(@CurrentUser() user: User, @Args('input') input: ChangePasswordInput): Promise<boolean> {
    return this.authService.changePassword(user.id, input);
  }
}
