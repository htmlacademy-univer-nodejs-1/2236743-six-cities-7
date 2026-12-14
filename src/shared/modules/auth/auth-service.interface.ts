import { DocumentType } from '@typegoose/typegoose';
import { LoginUserDto, UserEntity } from '../user/index.js';

export interface AuthService {
  verify(dto: LoginUserDto): Promise<DocumentType<UserEntity>>;
  authenticate(user: DocumentType<UserEntity>): Promise<string>;
}
