import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { CreateUserDto } from './dto/create-user.dto.js';
import { LoginUserDto } from './dto/login-user.dto.js';
import { LoggedUserRdo } from './rdo/logged-user.rdo.js';
import { UploadAvatarRdo } from './rdo/upload-avatar.rdo.js';
import { UserRdo } from './rdo/user.rdo.js';
import { AVATAR_MIME_TYPES } from './user.constant.js';
import { UserService } from './user-service.interface.js';
import { fillDTO } from '../../helpers/index.js';
import { Config, RestSchema } from '../../libs/config/index.js';
import {
  AnonymousRouteMiddleware,
  BaseController,
  HttpError,
  HttpMethod,
  PrivateRouteMiddleware,
  UploadFileMiddleware,
  ValidateDtoMiddleware,
} from '../../libs/rest/index.js';
import { Component } from '../../types/index.js';
import { AuthService } from '../auth/index.js';

@injectable()
export class UserController extends BaseController {
  constructor(
    @inject(Component.UserService) private readonly userService: UserService,
    @inject(Component.AuthService) private readonly authService: AuthService,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
  ) {
    super();

    this.addRoute({
      path: '/register',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [new AnonymousRouteMiddleware(), new ValidateDtoMiddleware(CreateUserDto)],
    });
    this.addRoute({
      path: '/login',
      method: HttpMethod.Post,
      handler: this.login,
      middlewares: [new ValidateDtoMiddleware(LoginUserDto)],
    });
    this.addRoute({
      path: '/login',
      method: HttpMethod.Get,
      handler: this.checkAuth,
      middlewares: [new PrivateRouteMiddleware()],
    });
    this.addRoute({
      path: '/avatar',
      method: HttpMethod.Post,
      handler: this.uploadAvatar,
      middlewares: [
        new PrivateRouteMiddleware(),
        new UploadFileMiddleware(this.config.get('UPLOAD_DIRECTORY'), 'avatar', AVATAR_MIME_TYPES),
      ],
    });
  }

  public async create({ body }: Request<unknown, unknown, CreateUserDto>, res: Response): Promise<void> {
    const existedUser = await this.userService.findByEmail(body.email);

    if (existedUser) {
      throw new HttpError(StatusCodes.CONFLICT, `User with email ${body.email} already exists.`, 'UserController');
    }

    const user = await this.userService.create(body, this.config.get('SALT'));
    this.created(res, fillDTO(UserRdo, user));
  }

  public async login({ body }: Request<unknown, unknown, LoginUserDto>, res: Response): Promise<void> {
    const user = await this.authService.verify(body);
    const token = await this.authService.authenticate(user);
    this.ok(res, fillDTO(LoggedUserRdo, { email: user.email, token }));
  }

  public async checkAuth({ tokenPayload }: Request, res: Response): Promise<void> {
    const user = await this.userService.findById(tokenPayload.id);

    if (!user) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, `User with id ${tokenPayload.id} not found.`, 'UserController');
    }

    this.ok(res, fillDTO(UserRdo, user));
  }

  public async uploadAvatar({ tokenPayload, file }: Request, res: Response): Promise<void> {
    const avatarPath = file?.filename;
    await this.userService.updateById(tokenPayload.id, { avatarPath });
    this.created(res, fillDTO(UploadAvatarRdo, { avatarPath }));
  }
}
