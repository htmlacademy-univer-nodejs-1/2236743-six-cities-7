import { IsEnum } from 'class-validator';
import { CityName } from '../../../types/index.js';

export class PremiumOffersQueryDto {
  @IsEnum(CityName)
  public city!: CityName;
}
