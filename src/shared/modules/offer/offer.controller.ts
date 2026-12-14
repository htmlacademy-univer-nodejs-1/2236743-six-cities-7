import { DocumentType } from '@typegoose/typegoose';
import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import { OffersQueryDto } from './dto/offers-query.dto.js';
import { PremiumOffersQueryDto } from './dto/premium-offers-query.dto.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';
import { OfferEntity } from './offer.entity.js';
import { OfferService } from './offer-service.interface.js';
import { OfferPreviewRdo } from './rdo/offer-preview.rdo.js';
import { OfferRdo } from './rdo/offer.rdo.js';
import { ParamOfferId } from './type/param-offer-id.type.js';
import { fillDTO } from '../../helpers/index.js';
import {
  BaseController,
  DocumentExistsMiddleware,
  HttpError,
  HttpMethod,
  PrivateRouteMiddleware,
  ValidateDtoMiddleware,
  ValidateObjectIdMiddleware,
} from '../../libs/rest/index.js';
import { Component, TokenPayload } from '../../types/index.js';
import { UserService } from '../user/index.js';

@injectable()
export class OfferController extends BaseController {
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
      middlewares: [new ValidateDtoMiddleware(OffersQueryDto, 'query')],
    });
    this.addRoute({
      path: '/',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [checkAuth, new ValidateDtoMiddleware(CreateOfferDto)],
    });
    this.addRoute({
      path: '/premium',
      method: HttpMethod.Get,
      handler: this.getPremium,
      middlewares: [new ValidateDtoMiddleware(PremiumOffersQueryDto, 'query')],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Get,
      handler: this.show,
      middlewares: [validateOfferId, checkOfferExists],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Patch,
      handler: this.update,
      middlewares: [checkAuth, validateOfferId, new ValidateDtoMiddleware(UpdateOfferDto), checkOfferExists],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Delete,
      handler: this.delete,
      middlewares: [checkAuth, validateOfferId, checkOfferExists],
    });
  }

  public async index({ query, tokenPayload }: Request<unknown, unknown, unknown, OffersQueryDto>, res: Response): Promise<void> {
    const offers = await this.offerService.find(query.limit);
    this.ok(res, await this.fillPreviews(offers, tokenPayload));
  }

  public async create({ body, tokenPayload }: Request<unknown, unknown, CreateOfferDto>, res: Response): Promise<void> {
    const result = await this.offerService.create({ ...body, authorId: tokenPayload.id, postDate: new Date() });
    const offer = await this.offerService.findById(result.id);
    this.created(res, fillDTO(OfferRdo, offer));
  }

  public async getPremium({ query, tokenPayload }: Request<unknown, unknown, unknown, PremiumOffersQueryDto>, res: Response): Promise<void> {
    const offers = await this.offerService.findPremiumByCity(query.city);
    this.ok(res, await this.fillPreviews(offers, tokenPayload));
  }

  public async show({ params, tokenPayload }: Request<ParamOfferId>, res: Response): Promise<void> {
    const offer = await this.offerService.findById(params.offerId);
    const favoriteIds = await this.getFavoriteIds(tokenPayload);
    this.ok(res, { ...fillDTO(OfferRdo, offer), isFavorite: favoriteIds.includes(params.offerId) });
  }

  public async update({ params, body, tokenPayload }: Request<ParamOfferId, unknown, UpdateOfferDto>, res: Response): Promise<void> {
    await this.checkAuthor(params.offerId, tokenPayload.id);
    const offer = await this.offerService.updateById(params.offerId, body);
    const favoriteIds = await this.getFavoriteIds(tokenPayload);
    this.ok(res, { ...fillDTO(OfferRdo, offer), isFavorite: favoriteIds.includes(params.offerId) });
  }

  public async delete({ params, tokenPayload }: Request<ParamOfferId>, res: Response): Promise<void> {
    await this.checkAuthor(params.offerId, tokenPayload.id);
    await this.offerService.deleteById(params.offerId);
    this.noContent(res);
  }

  private async checkAuthor(offerId: string, userId: string): Promise<void> {
    if (!await this.offerService.isAuthor(offerId, userId)) {
      throw new HttpError(StatusCodes.FORBIDDEN, `Offer ${offerId} belongs to another user.`, 'OfferController');
    }
  }

  private async getFavoriteIds(tokenPayload?: TokenPayload): Promise<string[]> {
    if (!tokenPayload) {
      return [];
    }

    const user = await this.userService.findById(tokenPayload.id);
    return user?.favorites.map((offerId) => offerId.toString()) ?? [];
  }

  private async fillPreviews(offers: DocumentType<OfferEntity>[], tokenPayload?: TokenPayload): Promise<OfferPreviewRdo[]> {
    const favoriteIds = await this.getFavoriteIds(tokenPayload);
    return offers.map((offer) => ({ ...fillDTO(OfferPreviewRdo, offer), isFavorite: favoriteIds.includes(offer.id) }));
  }
}
