import { buildSeedOrders } from '../data/seed-orders';
import { Order } from '../models/order.model';
import { getTrackingState } from './tracking';

function placedMinutesAgo(minutes: number, status: Order['status'] = 'placed'): Order {
  const order = buildSeedOrders()[0];
  return { ...order, status, estimatedMinutes: 40, createdAt: new Date(Date.now() - minutes * 60000).toISOString() };
}

describe('getTrackingState', () => {
  it('starts at "placed" with six steps', () => {
    const state = getTrackingState(placedMinutesAgo(0));
    expect(state.status).toBe('placed');
    expect(state.steps.length).toBe(6);
    expect(state.isActive).toBeTrue();
  });

  it('is preparing a few minutes in', () => {
    expect(getTrackingState(placedMinutesAgo(5)).status).toBe('preparing');
  });

  it('is out for delivery near the end of the window', () => {
    expect(getTrackingState(placedMinutesAgo(32)).status).toBe('out_for_delivery');
  });

  it('is delivered after the window', () => {
    const state = getTrackingState(placedMinutesAgo(45));
    expect(state.status).toBe('delivered');
    expect(state.isActive).toBeFalse();
    expect(state.steps.every(s => s.state === 'done')).toBeTrue();
  });

  it('keeps cancelled orders cancelled', () => {
    const state = getTrackingState(placedMinutesAgo(5, 'cancelled'));
    expect(state.status).toBe('cancelled');
    expect(state.isActive).toBeFalse();
  });
});
