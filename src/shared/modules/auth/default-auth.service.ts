import { DocumentType } from '@typegoose/typegoose';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { AuthService } from './auth-service.interface.js';
import { createJWT } from '../../helpers/index.js';
import { Config, RestSchema } from '../../libs/config/index.js';
import { HttpError } from '../../libs/rest/index.js';
import { Component } from '../../types/index.js';
import { LoginUserDto, UserEntity, UserService } from '../user/index.js';

@injectable()
export class DefaultAuthService implements AuthService {
  constructor(
    @inject(Component.UserService) private readonly userService: UserService,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
  ) {}

  public async verify({ email, password }: LoginUserDto): Promise<DocumentType<UserEntity>> {
    const user = await this.userService.findByEmail(email);

    if (!user || !user.verifyPassword(password, this.config.get('SALT'))) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'Incorrect email or password.', 'AuthService');
    }

    return user;
  }

  public authenticate(user: DocumentType<UserEntity>): Promise<string> {
    return createJWT({ id: user.id, email: user.email }, this.config.get('JWT_SECRET'));
  }
}
