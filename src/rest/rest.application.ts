import cors from 'cors';
import express, { Express, Request } from 'express';
import asyncHandler from 'express-async-handler';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { STATIC_FILES_ROUTE, STATIC_UPLOAD_ROUTE } from '../shared/constants/index.js';
import { getMongoURI } from '../shared/helpers/index.js';
import { Config, RestSchema } from '../shared/libs/config/index.js';
import { DatabaseClient } from '../shared/libs/database-client/index.js';
import { Logger } from '../shared/libs/logger/index.js';
import { Controller, ExceptionFilter, HttpError, ParseTokenMiddleware } from '../shared/libs/rest/index.js';
import { Component } from '../shared/types/index.js';

@injectable()
export class RestApplication {
  private readonly server: Express = express();

  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
    @inject(Component.DatabaseClient) private readonly databaseClient: DatabaseClient,
    @inject(Component.ExceptionFilter) private readonly exceptionFilter: ExceptionFilter,
    @inject(Component.OfferController) private readonly offerController: Controller,
    @inject(Component.CommentController) private readonly commentController: Controller,
    @inject(Component.UserController) private readonly userController: Controller,
    @inject(Component.FavoriteController) private readonly favoriteController: Controller,
  ) {}

  private async initDb(): Promise<void> {
    const mongoUri = getMongoURI(
      this.config.get('DB_USER'),
      this.config.get('DB_PASSWORD'),
      this.config.get('DB_HOST'),
      this.config.get('DB_PORT'),
      this.config.get('DB_NAME'),
    );

    await this.databaseClient.connect(mongoUri);
  }

  private async initMiddleware(): Promise<void> {
    const parseToken = new ParseTokenMiddleware(this.config.get('JWT_SECRET'));

    this.server.use(cors());
    this.server.use(express.json());
    this.server.use(STATIC_UPLOAD_ROUTE, express.static(this.config.get('UPLOAD_DIRECTORY')));
    this.server.use(STATIC_FILES_ROUTE, express.static(this.config.get('STATIC_DIRECTORY')));
    this.server.use(asyncHandler(parseToken.execute.bind(parseToken)));
  }

  private async initControllers(): Promise<void> {
    this.server.use('/offers', this.offerController.router);
    this.server.use('/offers', this.commentController.router);
    this.server.use('/users', this.userController.router);
    this.server.use('/favorites', this.favoriteController.router);
    this.server.use(({ method, path }: Request) => {
      throw new HttpError(StatusCodes.NOT_FOUND, `Route ${method} ${path} not found.`, 'RestApplication');
    });
  }

  private async initExceptionFilters(): Promise<void> {
    this.server.use(this.exceptionFilter.catch.bind(this.exceptionFilter));
  }

  private async initServer(): Promise<void> {
    await new Promise<void>((resolve, reject) => {
      this.server
        .listen(this.config.get('PORT'))
        .once('listening', resolve)
        .once('error', reject);
    });
  }

  public async init(): Promise<void> {
    this.logger.info('Application initialization');

    this.logger.info('Init database...');
    await this.initDb();
    this.logger.info('Init database completed');

    this.logger.info('Init app-level middleware...');
    await this.initMiddleware();

    this.logger.info('Init controllers...');
    await this.initControllers();

    this.logger.info('Init exception filters...');
    await this.initExceptionFilters();

    this.logger.info('Init server...');
    await this.initServer();
    this.logger.info(`Server started on http://localhost:${this.config.get('PORT')}`);
  }
}
