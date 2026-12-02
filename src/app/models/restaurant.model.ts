export interface RestaurantOffer {
  /** Coupon code this offer maps to (see Coupon). */
  code: string;
  title: string;
  description: string;
}

export interface Restaurant {
  uid: string;
  name: string;
  short_name: string;
  cover: string;
  cuisines: string[];
  rating: number;
  totalRating?: number;
  /** Average delivery time in minutes. */
  delivery_time: number;
  /** Distance from the selected address, in km. */
  distance?: number;
  /** Average price for two, in rupees. */
  price: number;
  address?: string;
  city?: string;
  description?: string;
  minOrder?: number;
  pureVeg?: boolean;
  offers?: RestaurantOffer[];
  openTime?: string;
  closeTime?: string;
  isClose?: boolean;
  latitude?: number;
  longitude?: number;
}
