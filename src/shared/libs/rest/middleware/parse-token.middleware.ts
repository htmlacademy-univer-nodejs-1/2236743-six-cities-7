import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { Middleware } from './middleware.interface.js';
import { verifyJWT } from '../../../helpers/index.js';
import { HttpError } from '../errors/http-error.js';

export class ParseTokenMiddleware implements Middleware {
  constructor(private readonly jwtSecret: string) {}

  public async execute(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const authorization = req.headers.authorization;

    if (!authorization) {
      next();
      return;
    }

    const [scheme, token] = authorization.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'Authorization header must be: Bearer <token>.', 'ParseTokenMiddleware');
    }

    try {
      req.tokenPayload = await verifyJWT(token, this.jwtSecret);
    } catch {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'Invalid or expired token.', 'ParseTokenMiddleware');
    }

    next();
  }
}
