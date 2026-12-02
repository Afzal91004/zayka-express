import { Component, NgModule, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { IonicModule, NavController } from '@ionic/angular';
import { ComponentsModule } from 'src/app/components/components.module';
import { IllustrationName } from 'src/app/components/common/illustration/illustration.component';
import { Order, TrackingState } from 'src/app/models/order.model';
import { OrderService } from 'src/app/services/order/order.service';
import { STATUS_LABEL } from 'src/app/utils/tracking';

const HEADLINES: Record<string, string> = {
  placed: 'Waiting for the restaurant',
  accepted: 'Order confirmed',
  preparing: 'Your food is being prepared',
  picked_up: 'Picked up and on the way',
  out_for_delivery: 'Arriving soon',
  delivered: 'Delivered. Enjoy your meal!',
  cancelled: 'This order was cancelled',
};

@Component({
  selector: 'app-track-order',
  templateUrl: './track-order.page.html',
  styleUrls: ['./track-order.page.scss'],
})
export class TrackOrderPage implements OnInit, OnDestroy {
  order: Order | undefined;
  state: TrackingState | null = null;
  loading = true;
  private timer: ReturnType<typeof setInterval>;

  constructor(private route: ActivatedRoute, private orders: OrderService, private navCtrl: NavController) { }

  async ngOnInit() {
    this.order = await this.orders.getOrder(this.route.snapshot.paramMap.get('orderId'));
    this.loading = false;
    this.refresh();
    // Re-evaluate the simulated timeline every 15 seconds.
    this.timer = setInterval(() => this.refresh(), 15000);
  }

  refresh() {
    if (this.order) this.state = this.orders.tracking(this.order);
  }

  get headline() {
    return this.state ? HEADLINES[this.state.status] : '';
  }

  get statusLabel() {
    return this.state ? STATUS_LABEL[this.state.status] : '';
  }

  get illustration(): IllustrationName {
    switch (this.state?.status) {
      case 'preparing':
      case 'accepted': return 'cooking';
      case 'picked_up':
      case 'out_for_delivery': return 'scooter';
      case 'delivered': return 'success';
      case 'cancelled': return 'error';
      default: return 'orders';
    }
  }

  get partnerAssigned() {
    return ['picked_up', 'out_for_delivery', 'delivered'].includes(this.state?.status || '');
  }

  help() {
    this.navCtrl.navigateForward(['/', 'tabs', 'help'], { queryParams: { order: this.order?.id } });
  }

  details() {
    this.navCtrl.navigateForward(['/', 'tabs', 'orders', this.order?.id]);
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }
}

@NgModule({
  imports: [CommonModule, IonicModule, ComponentsModule, RouterModule.forChild([{ path: '', component: TrackOrderPage }])],
  declarations: [TrackOrderPage],
})
export class TrackOrderPageModule {}
