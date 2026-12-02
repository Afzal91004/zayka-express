import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { CartService } from 'src/app/services/cart/cart.service';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
})
export class TabsPage implements OnInit, OnDestroy {

  cartCount = 0;
  private sub: Subscription;

  constructor(private cartService: CartService) { }

  ngOnInit() {
    this.sub = this.cartService.count$.subscribe(count => (this.cartCount = count));
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}
