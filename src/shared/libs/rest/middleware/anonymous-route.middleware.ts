import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { Middleware } from './middleware.interface.js';
import { HttpError } from '../errors/http-error.js';

export class AnonymousRouteMiddleware implements Middleware {
  public execute({ tokenPayload }: Request, _res: Response, next: NextFunction): void {
    if (tokenPayload) {
      throw new HttpError(StatusCodes.FORBIDDEN, 'Available only for anonymous clients.', 'AnonymousRouteMiddleware');
    }

    next();
  }
}
