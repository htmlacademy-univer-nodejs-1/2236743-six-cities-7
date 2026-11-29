import { Request, Response } from 'express';
import { inject, injectable } from 'inversify';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import { OffersQueryDto } from './dto/offers-query.dto.js';
import { PremiumOffersQueryDto } from './dto/premium-offers-query.dto.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';
import { OfferService } from './offer-service.interface.js';
import { OfferPreviewRdo } from './rdo/offer-preview.rdo.js';
import { OfferRdo } from './rdo/offer.rdo.js';
import { ParamOfferId } from './type/param-offer-id.type.js';
import { fillDTO } from '../../helpers/index.js';
import {
  BaseController,
  DocumentExistsMiddleware,
  HttpMethod,
  ValidateDtoMiddleware,
  ValidateObjectIdMiddleware,
} from '../../libs/rest/index.js';
import { Component } from '../../types/index.js';

@injectable()
export class OfferController extends BaseController {
  constructor(
    @inject(Component.OfferService) private readonly offerService: OfferService,
  ) {
    super();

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
      middlewares: [new ValidateDtoMiddleware(CreateOfferDto)],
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
      middlewares: [validateOfferId, new ValidateDtoMiddleware(UpdateOfferDto), checkOfferExists],
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Delete,
      handler: this.delete,
      middlewares: [validateOfferId, checkOfferExists],
    });
  }

  public async index({ query }: Request<unknown, unknown, unknown, OffersQueryDto>, res: Response): Promise<void> {
    const offers = await this.offerService.find(query.limit);
    this.ok(res, fillDTO(OfferPreviewRdo, offers));
  }

  public async create({ body }: Request<unknown, unknown, CreateOfferDto>, res: Response): Promise<void> {
    const result = await this.offerService.create({ ...body, postDate: new Date() });
    const offer = await this.offerService.findById(result.id);
    this.created(res, fillDTO(OfferRdo, offer));
  }

  public async getPremium({ query }: Request<unknown, unknown, unknown, PremiumOffersQueryDto>, res: Response): Promise<void> {
    const offers = await this.offerService.findPremiumByCity(query.city);
    this.ok(res, fillDTO(OfferPreviewRdo, offers));
  }

  public async show({ params }: Request<ParamOfferId>, res: Response): Promise<void> {
    const offer = await this.offerService.findById(params.offerId);
    this.ok(res, fillDTO(OfferRdo, offer));
  }

  public async update({ params, body }: Request<ParamOfferId, unknown, UpdateOfferDto>, res: Response): Promise<void> {
    const offer = await this.offerService.updateById(params.offerId, body);
    this.ok(res, fillDTO(OfferRdo, offer));
  }

  public async delete({ params }: Request<ParamOfferId>, res: Response): Promise<void> {
    await this.offerService.deleteById(params.offerId);
    this.noContent(res);
  }
}
