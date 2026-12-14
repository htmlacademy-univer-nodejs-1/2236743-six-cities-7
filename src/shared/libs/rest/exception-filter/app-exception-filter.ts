import { NextFunction, Request, Response } from 'express';
import { ReasonPhrases, StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { ExceptionFilter } from './exception-filter.interface.js';
import { HttpError } from '../errors/http-error.js';
import { ValidationError } from '../errors/validation-error.js';
import { Logger } from '../../logger/index.js';
import { Component } from '../../../types/index.js';

function isClientError(error: Error): error is Error & { status: number } {
  const { status } = error as { status?: unknown };
  return typeof status === 'number' && status >= StatusCodes.BAD_REQUEST && status < StatusCodes.INTERNAL_SERVER_ERROR;
}

@injectable()
export class AppExceptionFilter implements ExceptionFilter {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
  ) {}

  private handleValidationError(error: ValidationError, res: Response): void {
    const properties = error.details.map(({ property }) => property).join(', ');
    this.logger.warn(`[${error.detail}]: ${error.httpStatusCode} ${error.message} (${properties})`);
    res.status(error.httpStatusCode).json({ error: error.message, details: error.details });
  }

  private handleHttpError(error: HttpError, res: Response): void {
    this.logger.warn(`[${error.detail ?? 'HttpError'}]: ${error.httpStatusCode} ${error.message}`);
    res.status(error.httpStatusCode).json({ error: error.message });
  }

  private handleServerError(error: Error, res: Response): void {
    this.logger.error(error.message, error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: ReasonPhrases.INTERNAL_SERVER_ERROR });
  }

  public catch(error: Error, _req: Request, res: Response, _next: NextFunction): void {
    if (error instanceof ValidationError) {
      this.handleValidationError(error, res);
      return;
    }

    if (error instanceof HttpError) {
      this.handleHttpError(error, res);
      return;
    }

    if (isClientError(error)) {
      this.handleHttpError(new HttpError(error.status, error.message, 'Express'), res);
      return;
    }

    this.handleServerError(error, res);
  }
}
