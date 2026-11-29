import { ClassConstructor, plainToInstance } from 'class-transformer';
import { validate, ValidationError as ClassValidationError } from 'class-validator';
import { NextFunction, Request, Response } from 'express';
import { Middleware } from './middleware.interface.js';
import { ValidationError } from '../errors/validation-error.js';
import { ValidationErrorField } from '../types/validation-error-field.type.js';

type RequestSource = 'body' | 'query';

function reduceErrors(errors: ClassValidationError[], parentPath = ''): ValidationErrorField[] {
  return errors.flatMap(({ property, constraints, children }) => {
    const path = parentPath ? `${parentPath}.${property}` : property;
    const fields = constraints ? [{ property: path, messages: Object.values(constraints) }] : [];

    return [...fields, ...reduceErrors(children ?? [], path)];
  });
}

export class ValidateDtoMiddleware implements Middleware {
  constructor(
    private readonly dto: ClassConstructor<object>,
    private readonly source: RequestSource = 'body',
  ) {}

  public async execute(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const dtoInstance = plainToInstance(this.dto, req[this.source] ?? {});
    const errors = await validate(dtoInstance, { whitelist: true });

    if (errors.length > 0) {
      throw new ValidationError(reduceErrors(errors));
    }

    req[this.source] = dtoInstance;
    next();
  }
}
