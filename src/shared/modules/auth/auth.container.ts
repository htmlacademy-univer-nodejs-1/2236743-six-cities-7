import { ContainerModule } from 'inversify';
import { AuthService } from './auth-service.interface.js';
import { DefaultAuthService } from './default-auth.service.js';
import { Component } from '../../types/index.js';

export const authContainer = new ContainerModule((bind) => {
  bind<AuthService>(Component.AuthService).to(DefaultAuthService).inSingletonScope();
});
