import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ITEMS, RESTAURANTS } from 'src/app/data/mock-data';
import { GlobalService } from '../global/global.service';
import { CartService } from './cart.service';

const forno = RESTAURANTS.find(r => r.uid === 'r-forno');
const stack = RESTAURANTS.find(r => r.uid === 'r-stack');
const margherita = ITEMS.find(i => i.id === 'for-1');
const salad = ITEMS.find(i => i.id === 'for-6');
const burger = ITEMS.find(i => i.id === 'stk-1');
const medium = { groupId: 'size', groupName: 'Size', optionId: 'med', name: 'Medium', price: 120 };

describe('CartService', () => {
  let service: CartService;
  let confirm: jasmine.Spy;

  beforeEach(() => {
    localStorage.clear();
    confirm = jasmine.createSpy('confirm').and.resolveTo(true);
    TestBed.configureTestingModule({
      providers: [{ provide: GlobalService, useValue: { confirm, toast: () => undefined } }],
    });
    service = TestBed.inject(CartService);
  });

  it('merges identical configurations and splits different ones', async () => {
    await service.add(forno, margherita, [medium]);
    await service.add(forno, margherita, [medium]);
    await service.add(forno, margherita, []);
    expect(service.snapshot.items.length).toBe(2);
    expect(service.quantityOf('for-1')).toBe(3);
    expect(service.snapshot.items[0].unitPrice).toBe(margherita.price + 120);
  });

  it('removes a line when decremented to zero and clears the cart when empty', async () => {
    await service.add(forno, salad);
    service.decrement(service.snapshot.items[0].lineId);
    expect(service.snapshot).toBeNull();
    expect(await firstValueFrom(service.count$)).toBe(0);
  });

  it('reports ambiguous decrements for multi-line dishes', async () => {
    await service.add(forno, margherita, [medium]);
    await service.add(forno, margherita, []);
    expect(service.decrementItem('for-1')).toBe('ambiguous');
  });

  it('asks before replacing another restaurant’s cart', async () => {
    await service.add(forno, salad);
    confirm.and.resolveTo(false);
    expect(await service.add(stack, burger)).toBeFalse();
    expect(service.snapshot.restaurant.uid).toBe('r-forno');

    confirm.and.resolveTo(true);
    expect(await service.add(stack, burger)).toBeTrue();
    expect(service.snapshot.restaurant.uid).toBe('r-stack');
    expect(service.snapshot.items.length).toBe(1);
  });

  it('validates coupons and updates the bill', async () => {
    await service.add(forno, salad);
    expect(service.applyCoupon('NOPE').ok).toBeFalse();
    expect(service.applyCoupon('feast120').ok).toBeFalse(); // below ₹599
    expect(service.applyCoupon('welcome50').ok).toBeTrue();
    const bill = await firstValueFrom(service.bill$);
    expect(bill.couponCode).toBe('WELCOME50');
    expect(bill.discount).toBe(100);
    service.removeCoupon();
    expect((await firstValueFrom(service.bill$)).discount).toBe(0);
  });
});
