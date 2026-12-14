import { StatusCodes } from 'http-status-codes';
import { HttpError } from './http-error.js';
import { ValidationErrorField } from '../types/validation-error-field.type.js';

export class ValidationError extends HttpError {
  constructor(public readonly details: ValidationErrorField[]) {
    super(StatusCodes.BAD_REQUEST, 'Validation error', 'ValidateDtoMiddleware');
  }
}
