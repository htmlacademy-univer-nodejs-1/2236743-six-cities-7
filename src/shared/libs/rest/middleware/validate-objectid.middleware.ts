import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { isObjectIdOrHexString } from 'mongoose';
import { Middleware } from './middleware.interface.js';
import { HttpError } from '../errors/http-error.js';

export class ValidateObjectIdMiddleware implements Middleware {
  constructor(private readonly paramName: string) {}

  public execute({ params }: Request, _res: Response, next: NextFunction): void {
    const objectId = params[this.paramName];

    if (!isObjectIdOrHexString(objectId)) {
      throw new HttpError(StatusCodes.BAD_REQUEST, `Invalid ${this.paramName}: ${objectId}.`, 'ValidateObjectIdMiddleware');
    }

    next();
  }
}
