import { Order, OrderStatus, TrackingState, TrackingStep } from '../models/order.model';

interface StepDef {
  key: OrderStatus;
  label: string;
  description: string;
  /** Minutes after placement, as a fraction of the delivery window (or absolute when < 1 is not suitable). */
  at: (window: number) => number;
}

/**
 * Client-side simulation of the order lifecycle. Once a backend pushes real
 * status updates, replace `getTrackingState` with data from the server and keep
 * the TrackingState shape for the UI.
 */
const STEPS: StepDef[] = [
  { key: 'placed', label: 'Order placed', description: 'We have received your order', at: () => 0 },
  { key: 'accepted', label: 'Restaurant accepted', description: 'The restaurant confirmed your order', at: () => 1 },
  { key: 'preparing', label: 'Preparing your food', description: 'Your food is being freshly prepared', at: () => 3 },
  { key: 'picked_up', label: 'Picked up', description: 'Your order has left the restaurant', at: w => Math.max(w - 12, 5) },
  { key: 'out_for_delivery', label: 'Out for delivery', description: 'Your order is on its way to you', at: w => Math.max(w - 10, 6) },
  { key: 'delivered', label: 'Delivered', description: 'Enjoy your meal!', at: w => w },
];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: 'Order placed',
  accepted: 'Accepted',
  preparing: 'Preparing',
  picked_up: 'On the way',
  out_for_delivery: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export type StatusTone = 'success' | 'warning' | 'error' | 'neutral' | 'primary';

export function statusTone(status: OrderStatus): StatusTone {
  switch (status) {
    case 'delivered': return 'success';
    case 'cancelled': return 'error';
    case 'picked_up':
    case 'out_for_delivery': return 'primary';
    default: return 'warning';
  }
}

export function getTrackingState(order: Order, now: Date = new Date()): TrackingState {
  const placedAt = new Date(order.createdAt);
  const window = order.estimatedMinutes;
  const arrivalTime = new Date(placedAt.getTime() + window * 60000);
  const elapsed = (now.getTime() - placedAt.getTime()) / 60000;

  if (order.status === 'cancelled') {
    return {
      status: 'cancelled',
      steps: [{
        key: 'cancelled', label: 'Order cancelled', description: 'This order was cancelled',
        state: 'done', time: placedAt,
      }],
      arrivalTime,
      minutesLeft: 0,
      progress: 0,
      isActive: false,
    };
  }

  let currentIndex = 0;
  STEPS.forEach((s, i) => {
    if (elapsed >= s.at(window)) currentIndex = i;
  });

  const steps: TrackingStep[] = STEPS.map((s, i) => ({
    key: s.key,
    label: s.label,
    description: s.description,
    state: i < currentIndex ? 'done' : i === currentIndex ? 'current' : 'upcoming',
    time: new Date(placedAt.getTime() + s.at(window) * 60000),
  }));

  const status = STEPS[currentIndex].key;
  const isActive = status !== 'delivered';
  if (!isActive) steps[steps.length - 1].state = 'done';

  return {
    status,
    steps,
    arrivalTime,
    minutesLeft: Math.max(0, Math.ceil(window - elapsed)),
    progress: Math.min(1, Math.max(0, elapsed / window)),
    isActive,
  };
}
