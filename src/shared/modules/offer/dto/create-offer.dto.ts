import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsMongoId,
  IsString,
  IsUrl,
  Length,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { LocationDto } from './location.dto.js';
import { CityName, Good, OfferType } from '../../../types/index.js';

export class CreateOfferDto {
  @IsString()
  @Length(10, 100)
  public title!: string;

  @IsString()
  @Length(20, 1024)
  public description!: string;

  public postDate!: Date;

  @IsEnum(CityName)
  public city!: CityName;

  @IsUrl()
  public previewImage!: string;

  @IsArray()
  @ArrayMinSize(6)
  @ArrayMaxSize(6)
  @IsUrl({}, { each: true })
  public images!: string[];

  @IsBoolean()
  public isPremium!: boolean;

  @IsEnum(OfferType)
  public type!: OfferType;

  @IsInt()
  @Min(1)
  @Max(8)
  public bedrooms!: number;

  @IsInt()
  @Min(1)
  @Max(10)
  public maxAdults!: number;

  @IsInt()
  @Min(100)
  @Max(100000)
  public price!: number;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsEnum(Good, { each: true })
  public goods!: Good[];

  @IsMongoId()
  public authorId!: string;

  @ValidateNested()
  @Type(() => LocationDto)
  public location!: LocationDto;
}
