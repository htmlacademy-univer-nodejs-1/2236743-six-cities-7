import { ContainerModule } from 'inversify';
import { FavoriteController } from './favorite.controller.js';
import { Controller } from '../../libs/rest/index.js';
import { Component } from '../../types/index.js';

export const favoriteContainer = new ContainerModule((bind) => {
  bind<Controller>(Component.FavoriteController).to(FavoriteController).inSingletonScope();
});
