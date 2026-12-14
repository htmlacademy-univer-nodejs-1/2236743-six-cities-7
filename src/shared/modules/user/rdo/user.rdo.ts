import { Expose } from 'class-transformer';
import { DEFAULT_AVATAR_FILE } from '../../../constants/index.js';
import { UserType } from '../../../types/index.js';

export class UserRdo {
  @Expose()
  public id!: string;

  @Expose()
  public name!: string;

  @Expose()
  public email!: string;

  @Expose()
  public avatarPath = DEFAULT_AVATAR_FILE;

  @Expose()
  public type!: UserType;
}
