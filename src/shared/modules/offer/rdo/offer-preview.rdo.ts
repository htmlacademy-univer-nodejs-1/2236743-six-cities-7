import { Expose } from 'class-transformer';
import { CityName, OfferType } from '../../../types/index.js';

export class OfferPreviewRdo {
  @Expose()
  public id!: string;

  @Expose()
  public title!: string;

  @Expose()
  public type!: OfferType;

  @Expose()
  public price!: number;

  @Expose()
  public city!: CityName;

  @Expose()
  public previewImage!: string;

  @Expose()
  public isPremium!: boolean;

  @Expose()
  public isFavorite = false;

  @Expose()
  public rating!: number;

  @Expose()
  public postDate!: Date;

  @Expose()
  public commentsCount!: number;
}
