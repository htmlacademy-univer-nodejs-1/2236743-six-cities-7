import { UserType } from '../const';
import type { CityName, Location, Type } from './types';

export type ApiUser = {
  id: string;
  name: string;
  email: string;
  avatarPath: string;
  type: UserType;
};

export type ApiOfferPreview = {
  id: string;
  title: string;
  type: Type;
  price: number;
  city: CityName;
  previewImage: string;
  isPremium: boolean;
  isFavorite: boolean;
  rating: number;
  postDate: string;
  commentsCount: number;
};

export type ApiOffer = ApiOfferPreview & {
  description: string;
  images: string[];
  bedrooms: number;
  maxAdults: number;
  goods: string[];
  author: ApiUser;
  location: Location;
};

export type ApiOfferInput = Pick<
  ApiOffer,
  'title' | 'description' | 'city' | 'previewImage' | 'images' | 'isPremium' | 'type' | 'bedrooms' | 'maxAdults' | 'price' | 'goods' | 'location'
>;

export type ApiComment = {
  id: string;
  text: string;
  rating: number;
  postDate: string;
  author: ApiUser;
};

export type ApiAuthInfo = {
  email: string;
  token: string;
};

export type ApiError = {
  error: string;
  details?: { property: string; messages: string[] }[];
};
