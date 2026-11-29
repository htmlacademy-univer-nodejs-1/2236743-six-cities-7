import { types } from '@typegoose/typegoose';
import { ContainerModule } from 'inversify';
import { CommentController } from './comment.controller.js';
import { CommentEntity, CommentModel } from './comment.entity.js';
import { CommentService } from './comment-service.interface.js';
import { DefaultCommentService } from './default-comment.service.js';
import { Controller } from '../../libs/rest/index.js';
import { Component } from '../../types/index.js';

export const commentContainer = new ContainerModule((bind) => {
  bind<CommentService>(Component.CommentService).to(DefaultCommentService).inSingletonScope();
  bind<types.ModelType<CommentEntity>>(Component.CommentModel).toConstantValue(CommentModel);
  bind<Controller>(Component.CommentController).to(CommentController).inSingletonScope();
});
