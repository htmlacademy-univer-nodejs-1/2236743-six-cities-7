import { Request, Response } from 'express';
import { inject, injectable } from 'inversify';
import { CommentService } from './comment-service.interface.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { CommentRdo } from './rdo/comment.rdo.js';
import { fillDTO } from '../../helpers/index.js';
import {
  BaseController,
  DocumentExistsMiddleware,
  HttpMethod,
  PrivateRouteMiddleware,
  ValidateDtoMiddleware,
  ValidateObjectIdMiddleware,
} from '../../libs/rest/index.js';
import { Component } from '../../types/index.js';
import { OfferService, ParamOfferId } from '../offer/index.js';

@injectable()
export class CommentController extends BaseController {
  constructor(
    @inject(Component.CommentService) private readonly commentService: CommentService,
    @inject(Component.OfferService) private readonly offerService: OfferService,
  ) {
    super();

    const validateOfferId = new ValidateObjectIdMiddleware('offerId');
    const checkOfferExists = new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId');

    this.addRoute({
      path: '/:offerId/comments',
      method: HttpMethod.Get,
      handler: this.index,
      middlewares: [validateOfferId, checkOfferExists],
    });
    this.addRoute({
      path: '/:offerId/comments',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [
        new PrivateRouteMiddleware(),
        validateOfferId,
        new ValidateDtoMiddleware(CreateCommentDto),
        checkOfferExists,
      ],
    });
  }

  public async index({ params }: Request<ParamOfferId>, res: Response): Promise<void> {
    const comments = await this.commentService.findByOfferId(params.offerId);
    this.ok(res, fillDTO(CommentRdo, comments));
  }

  public async create({ params, body, tokenPayload }: Request<ParamOfferId, unknown, CreateCommentDto>, res: Response): Promise<void> {
    const comment = await this.commentService.create({ ...body, offerId: params.offerId, authorId: tokenPayload.id });
    this.created(res, fillDTO(CommentRdo, comment));
  }
}
