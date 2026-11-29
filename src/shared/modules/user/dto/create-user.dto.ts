import { IsEmail, IsEnum, IsString, Length } from 'class-validator';
import { UserType } from '../../../types/index.js';

export class CreateUserDto {
  @IsString()
  @Length(1, 15)
  public name!: string;

  @IsEmail()
  public email!: string;

  public avatarPath?: string;

  @IsString()
  @Length(6, 12)
  public password!: string;

  @IsEnum(UserType)
  public type!: UserType;
}
