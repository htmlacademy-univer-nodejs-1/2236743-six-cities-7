import { StatusCodes } from 'http-status-codes';
import { injectable } from 'inversify';
import { BaseController, HttpError, HttpMethod, ValidateObjectIdMiddleware } from '../../libs/rest/index.js';

@injectable()
export class FavoriteController extends BaseController {
  constructor() {
    super();

    const validateOfferId = new ValidateObjectIdMiddleware('offerId');

    this.addRoute({
      path: '/',
      method: HttpMethod.Get,
      handler: this.index,
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [validateOfferId],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Delete,
      handler: this.delete,
      middlewares: [validateOfferId],
    });
  }

  public async index(): Promise<void> {
    throw new HttpError(StatusCodes.NOT_IMPLEMENTED, 'Not implemented', 'FavoriteController');
  }

  public async create(): Promise<void> {
    throw new HttpError(StatusCodes.NOT_IMPLEMENTED, 'Not implemented', 'FavoriteController');
  }

  public async delete(): Promise<void> {
    throw new HttpError(StatusCodes.NOT_IMPLEMENTED, 'Not implemented', 'FavoriteController');
  }
}
