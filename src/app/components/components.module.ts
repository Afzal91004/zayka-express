import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { IllustrationComponent } from './common/illustration/illustration.component';
import { EmptyStateComponent } from './common/empty-state/empty-state.component';
import { QtyStepperComponent } from './common/qty-stepper/qty-stepper.component';
import { SectionHeaderComponent } from './common/section-header/section-header.component';
import { VegMarkComponent } from './common/veg-mark/veg-mark.component';
import { StatusPillComponent } from './common/status-pill/status-pill.component';
import { SkeletonsComponent } from './common/skeletons/skeletons.component';
import { RestaurantCardComponent } from './restaurant/restaurant-card/restaurant-card.component';
import { OfferCardComponent } from './restaurant/offer-card/offer-card.component';
import { FoodRowComponent } from './food/food-row/food-row.component';
import { DishCardComponent } from './food/dish-card/dish-card.component';
import { FoodDetailComponent } from './food/food-detail/food-detail.component';
import { CartLineComponent } from './cart/cart-line/cart-line.component';
import { BillDetailsComponent } from './cart/bill-details/bill-details.component';
import { CouponSheetComponent } from './cart/coupon-sheet/coupon-sheet.component';
import { AddressPickerComponent } from './cart/address-picker/address-picker.component';
import { AddressSummaryComponent } from './cart/address-summary/address-summary.component';
import { OrderCardComponent } from './account/order-card/order-card.component';
import { MapComponent } from './map/map.component';

const COMPONENTS = [
  IllustrationComponent,
  EmptyStateComponent,
  QtyStepperComponent,
  SectionHeaderComponent,
  VegMarkComponent,
  StatusPillComponent,
  SkeletonsComponent,
  RestaurantCardComponent,
  OfferCardComponent,
  FoodRowComponent,
  DishCardComponent,
  FoodDetailComponent,
  CartLineComponent,
  BillDetailsComponent,
  CouponSheetComponent,
  AddressPickerComponent,
  AddressSummaryComponent,
  OrderCardComponent,
  MapComponent,
];

/** Shared presentational components. Import this into every page module. */
@NgModule({
  declarations: COMPONENTS,
  imports: [CommonModule, FormsModule, IonicModule],
  exports: COMPONENTS,
})
export class ComponentsModule { }
