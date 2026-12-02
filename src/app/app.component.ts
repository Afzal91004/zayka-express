import { Component, OnInit } from '@angular/core';
import { AddressService } from './services/address/address.service';
import { CartService } from './services/cart/cart.service';
import { OrderService } from './services/order/order.service';
import { UserService } from './services/user/user.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent implements OnInit {
  constructor(
    private cart: CartService,
    private addresses: AddressService,
    private orders: OrderService,
    private user: UserService,
  ) {}

  ngOnInit() {
    // Restore locally persisted state once, before any page needs it.
    this.cart.load();
    this.addresses.load();
    this.orders.load();
    this.user.load();
  }
}
