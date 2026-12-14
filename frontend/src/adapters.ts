import { CityLocation, UserType } from './const';
import type { ApiComment, ApiOffer, ApiOfferInput, ApiOfferPreview, ApiUser } from './types/api';
import type { Comment, NewOffer, Offer, User } from './types/types';

const EMPTY_USER: User = {
  name: '',
  email: '',
  avatarUrl: '',
  type: UserType.Regular,
};

export const adaptUser = ({ name, email, avatarPath, type }: ApiUser): User => ({
  name,
  email,
  avatarUrl: avatarPath,
  type,
});

// The offers list returns only card fields: details stay empty and the map uses the city center.
export const adaptOfferPreview = (offer: ApiOfferPreview): Offer => ({
  id: offer.id,
  title: offer.title,
  type: offer.type,
  price: offer.price,
  rating: offer.rating,
  isPremium: offer.isPremium,
  isFavorite: offer.isFavorite,
  previewImage: offer.previewImage,
  city: { name: offer.city, location: CityLocation[offer.city] },
  location: CityLocation[offer.city],
  description: '',
  bedrooms: 0,
  maxAdults: 0,
  goods: [],
  images: [],
  host: EMPTY_USER,
});

export const adaptOffer = (offer: ApiOffer): Offer => ({
  ...adaptOfferPreview(offer),
  location: offer.location,
  description: offer.description,
  bedrooms: offer.bedrooms,
  maxAdults: offer.maxAdults,
  goods: offer.goods,
  images: offer.images,
  host: adaptUser(offer.author),
});

export const adaptComment = ({ id, text, rating, postDate, author }: ApiComment): Comment => ({
  id,
  comment: text,
  date: postDate,
  rating,
  user: adaptUser(author),
});

export const adaptOfferToServer = (offer: NewOffer | Offer): ApiOfferInput => ({
  title: offer.title,
  description: offer.description,
  city: offer.city.name,
  previewImage: offer.previewImage,
  images: offer.images,
  isPremium: offer.isPremium,
  type: offer.type,
  bedrooms: offer.bedrooms,
  maxAdults: offer.maxAdults,
  price: offer.price,
  goods: offer.goods,
  location: offer.location,
});
