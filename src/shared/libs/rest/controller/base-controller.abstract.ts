import { Response, Router } from 'express';
import asyncHandler from 'express-async-handler';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { Controller } from './controller.interface.js';
import { Component } from '../../../types/index.js';
import { PathTransformer } from '../transform/path-transformer.js';
import { Route } from '../types/route.interface.js';

@injectable()
export abstract class BaseController implements Controller {
  public readonly router = Router();

  @inject(Component.PathTransformer)
  private readonly pathTransformer!: PathTransformer;

  protected addRoute(route: Route): void {
    const middlewares = route.middlewares?.map((middleware) => asyncHandler(middleware.execute.bind(middleware))) ?? [];
    this.router[route.method](route.path, ...middlewares, asyncHandler(route.handler.bind(this)));
  }

  protected send<T>(res: Response, statusCode: number, data: T): void {
    res.status(statusCode).json(this.pathTransformer.execute(data));
  }

  protected ok<T>(res: Response, data: T): void {
    this.send(res, StatusCodes.OK, data);
  }

  protected created<T>(res: Response, data: T): void {
    this.send(res, StatusCodes.CREATED, data);
  }

  protected noContent(res: Response): void {
    res.status(StatusCodes.NO_CONTENT).end();
  }
}
