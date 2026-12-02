import { Address } from './address.model';
import { Bill, CartLine } from './cart.model';
import { Restaurant } from './restaurant.model';

export type PaymentMethod = 'cod' | 'upi' | 'card';

export type OrderStatus =
  | 'placed'
  | 'accepted'
  | 'preparing'
  | 'picked_up'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface Order {
  id: string;
  restaurant: Restaurant;
  items: CartLine[];
  bill: Bill;
  address: Address;
  paymentMethod: PaymentMethod;
  /** Last known status. Live orders advance on the client until a backend drives this. */
  status: OrderStatus;
  /** ISO timestamp. */
  createdAt: string;
  /** Promised delivery window in minutes from createdAt. */
  estimatedMinutes: number;
  instructions?: string;
  contact: { name: string; phone: string };
}

export interface TrackingStep {
  key: OrderStatus;
  label: string;
  description: string;
  state: 'done' | 'current' | 'upcoming';
  /** Time the step happened (done/current) or is expected (upcoming). */
  time: Date;
}

export interface TrackingState {
  status: OrderStatus;
  steps: TrackingStep[];
  arrivalTime: Date;
  minutesLeft: number;
  /** 0..1 progress through the delivery window. */
  progress: number;
  isActive: boolean;
}
