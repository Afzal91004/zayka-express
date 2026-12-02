import { Injectable } from '@angular/core';
import { AlertController, LoadingController, ToastController } from '@ionic/angular';
import { AddressType } from 'src/app/models/address.model';

/** App-wide UI helpers: toasts, confirmations and loaders. */
@Injectable({
  providedIn: 'root'
})
export class GlobalService {

  private loader: HTMLIonLoadingElement | null = null;
  private activeToast: HTMLIonToastElement | null = null;

  constructor(
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController,
  ) { }

  async toast(message: string, icon = 'checkmark-circle', duration = 2200) {
    if (this.activeToast) await this.activeToast.dismiss().catch(() => undefined);
    // Let the triggering change render first (e.g. the cart bar appearing) so we anchor above it.
    await new Promise(resolve => setTimeout(resolve, 60));
    this.activeToast = await this.toastCtrl.create({
      message,
      icon,
      duration,
      position: 'bottom',
      cssClass: 'app-toast',
      // Float above whichever bottom bar is visible (cart bar, page footer or tab bar).
      positionAnchor: this.bottomAnchor(),
    });
    await this.activeToast.present();
  }

  successToast(message: string) {
    return this.toast(message, 'checkmark-circle');
  }

  errorToast(message = 'Something went wrong. Please try again.') {
    return this.toast(message, 'alert-circle', 3500);
  }

  async showAlert(message: string, header?: string, buttons?: any[]) {
    const alert = await this.alertCtrl.create({
      header: header || 'Notice',
      message,
      buttons: buttons || ['OK'],
    });
    await alert.present();
  }

  /** Resolves true when the user confirms. */
  async confirm(header: string, message: string, confirmText = 'Confirm', destructive = false): Promise<boolean> {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: confirmText, role: 'confirm', cssClass: destructive ? 'alert-danger' : '' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === 'confirm';
  }

  async showLoader(message?: string) {
    await this.hideLoader();
    this.loader = await this.loadingCtrl.create({ message, spinner: 'crescent' });
    await this.loader.present();
  }

  async hideLoader() {
    if (this.loader) {
      const loader = this.loader;
      this.loader = null;
      await loader.dismiss().catch(() => undefined);
    }
  }

  /** The visible element closest to the bottom of the screen that a toast should sit above. */
  private bottomAnchor(): HTMLElement | undefined {
    const visible = (el: Element | null): el is HTMLElement =>
      !!el && (el as HTMLElement).offsetParent !== null && !el.closest('.ion-page-hidden');
    const page = Array.from(document.querySelectorAll('.ion-page:not(.ion-page-hidden)')).pop();
    const candidates = [
      page?.querySelector('.cart-bar-wrap'),
      page?.querySelector('ion-footer'),
      document.getElementById('app-tab-bar'),
    ];
    return candidates.find(visible);
  }

  getIcon(type: AddressType | string) {
    switch ((type || '').toLowerCase()) {
      case 'home': return 'home-outline';
      case 'work': return 'briefcase-outline';
      default: return 'location-outline';
    }
  }
}
