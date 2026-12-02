import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    // Primary tabs (bottom navigation visible)
    path: '',
    component: TabsPage,
    children: [
      { path: 'home', loadChildren: () => import('./home/home.module').then(m => m.HomePageModule) },
      { path: 'search', loadChildren: () => import('./search/search.module').then(m => m.SearchPageModule) },
      { path: 'cart', loadChildren: () => import('./cart/cart.module').then(m => m.CartPageModule) },
      { path: 'account', loadChildren: () => import('./account/account.module').then(m => m.AccountPageModule) },
      { path: '', redirectTo: '/tabs/home', pathMatch: 'full' },
    ],
  },

  // Focused flows (no bottom navigation)
  { path: 'restaurants/:restaurantId', loadChildren: () => import('./items/items.module').then(m => m.ItemsPageModule) },
  { path: 'checkout', loadChildren: () => import('./checkout/checkout.page').then(m => m.CheckoutPageModule) },
  { path: 'order-success/:orderId', loadChildren: () => import('./order-success/order-success.page').then(m => m.OrderSuccessPageModule) },
  { path: 'orders', loadChildren: () => import('./orders/orders.page').then(m => m.OrdersPageModule) },
  { path: 'orders/:orderId/track', loadChildren: () => import('./track-order/track-order.page').then(m => m.TrackOrderPageModule) },
  { path: 'orders/:orderId', loadChildren: () => import('./order-detail/order-detail.page').then(m => m.OrderDetailPageModule) },
  { path: 'address', loadChildren: () => import('./address/address.module').then(m => m.AddressPageModule) },
  { path: 'profile', loadChildren: () => import('./profile/profile.page').then(m => m.ProfilePageModule) },
  { path: 'favourites', loadChildren: () => import('./favourites/favourites.page').then(m => m.FavouritesPageModule) },
  { path: 'help', loadChildren: () => import('./help/help.page').then(m => m.HelpPageModule) },
  { path: 'settings', loadChildren: () => import('./settings/settings.page').then(m => m.SettingsPageModule) },
  { path: 'legal/:doc', loadChildren: () => import('./legal/legal.page').then(m => m.LegalPageModule) },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TabsPageRoutingModule {}
