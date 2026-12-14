import { Request, Response } from 'express';
import { inject, injectable } from 'inversify';
import { fillDTO } from '../../helpers/index.js';
import {
  BaseController,
  DocumentExistsMiddleware,
  HttpMethod,
  PrivateRouteMiddleware,
  ValidateObjectIdMiddleware,
} from '../../libs/rest/index.js';
import { Component } from '../../types/index.js';
import { OfferPreviewRdo, OfferService, ParamOfferId } from '../offer/index.js';
import { UserService } from '../user/index.js';

@injectable()
export class FavoriteController extends BaseController {
  constructor(
    @inject(Component.OfferService) private readonly offerService: OfferService,
    @inject(Component.UserService) private readonly userService: UserService,
  ) {
    super();

    const checkAuth = new PrivateRouteMiddleware();
    const validateOfferId = new ValidateObjectIdMiddleware('offerId');
    const checkOfferExists = new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId');

    this.addRoute({
      path: '/',
      method: HttpMethod.Get,
      handler: this.index,
      middlewares: [checkAuth],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [checkAuth, validateOfferId, checkOfferExists],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Delete,
      handler: this.delete,
      middlewares: [checkAuth, validateOfferId, checkOfferExists],
    });
  }

  public async index({ tokenPayload }: Request, res: Response): Promise<void> {
    const offers = await this.userService.findFavorites(tokenPayload.id);
    this.ok(res, offers.map((offer) => ({ ...fillDTO(OfferPreviewRdo, offer), isFavorite: true })));
  }

  public async create({ params, tokenPayload }: Request<ParamOfferId>, res: Response): Promise<void> {
    await this.userService.addFavorite(tokenPayload.id, params.offerId);
    const offer = await this.offerService.findById(params.offerId);
    this.ok(res, { ...fillDTO(OfferPreviewRdo, offer), isFavorite: true });
  }

  public async delete({ params, tokenPayload }: Request<ParamOfferId>, res: Response): Promise<void> {
    await this.userService.removeFavorite(tokenPayload.id, params.offerId);
    this.noContent(res);
  }
}
