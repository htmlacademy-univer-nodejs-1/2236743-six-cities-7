import { NextFunction, Request, RequestHandler, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { extension } from 'mime-types';
import multer, { diskStorage, MulterError } from 'multer';
import { nanoid } from 'nanoid';
import { Middleware } from './middleware.interface.js';
import { HttpError } from '../errors/http-error.js';

export class UploadFileMiddleware implements Middleware {
  private readonly upload: RequestHandler;

  constructor(
    uploadDirectory: string,
    private readonly fieldName: string,
    allowedMimeTypes: string[],
  ) {
    const storage = diskStorage({
      destination: uploadDirectory,
      filename: (_req, file, callback) => callback(null, `${nanoid()}.${extension(file.mimetype)}`),
    });

    this.upload = multer({
      storage,
      fileFilter: (_req, file, callback) => {
        if (!allowedMimeTypes.includes(file.mimetype)) {
          callback(new HttpError(StatusCodes.BAD_REQUEST, `Unsupported file type: ${file.mimetype}.`, 'UploadFileMiddleware'));
          return;
        }

        callback(null, true);
      },
    }).single(fieldName);
  }

  public execute(req: Request, res: Response, next: NextFunction): void {
    this.upload(req, res, (error?: unknown) => {
      if (error instanceof MulterError) {
        next(new HttpError(StatusCodes.BAD_REQUEST, error.message, 'UploadFileMiddleware'));
        return;
      }

      if (error) {
        next(error);
        return;
      }

      if (!req.file) {
        next(new HttpError(StatusCodes.BAD_REQUEST, `File ${this.fieldName} is required.`, 'UploadFileMiddleware'));
        return;
      }

      next();
    });
  }
}
