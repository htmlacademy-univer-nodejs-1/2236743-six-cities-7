import { NextFunction, Request, Response } from 'express';
import { HttpMethod } from './http-method.enum.js';
import { Middleware } from '../middleware/middleware.interface.js';

export interface Route {
  path: string;
  method: HttpMethod;
  handler(req: Request<unknown, unknown, unknown, unknown>, res: Response, next: NextFunction): Promise<void>;
  middlewares?: Middleware[];
}
