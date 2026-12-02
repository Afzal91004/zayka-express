import { Component, NgModule, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonicModule, NavController } from '@ionic/angular';
import { ComponentsModule } from 'src/app/components/components.module';
import { GlobalService } from 'src/app/services/global/global.service';
import { initialsOf, UserService } from 'src/app/services/user/user.service';

@Component({
  selector: 'app-profile',
  template: `
    <ion-header class="ion-no-border app-header">
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/account" text=""></ion-back-button></ion-buttons>
        <ion-title>Edit profile</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <form class="app-container app-narrow page" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="photo">
          <div class="avatar">
            <img *ngIf="avatar; else initialsTpl" [src]="avatar" alt="Profile photo" />
            <ng-template #initialsTpl>{{ initials }}</ng-template>
            <label class="cam" aria-label="Change profile photo">
              <ion-icon name="camera" aria-hidden="true"></ion-icon>
              <input type="file" accept="image/*" (change)="pickPhoto($event)" />
            </label>
          </div>
          <button type="button" class="app-link remove" *ngIf="avatar" (click)="removePhoto()">Remove photo</button>
        </div>

        <div class="fields">
          <div>
            <ion-input class="app-input" fill="outline" mode="md" label="Full name" labelPlacement="floating"
              formControlName="name" autocomplete="name" [errorText]="error('name')"></ion-input>
          </div>
          <div>
            <ion-input class="app-input" fill="outline" mode="md" label="Mobile number" labelPlacement="floating"
              formControlName="phone" type="tel" inputmode="numeric" maxlength="10" autocomplete="tel-national"
              [errorText]="error('phone')" helperText="10-digit Indian mobile number">
            </ion-input>
          </div>
          <div>
            <ion-input class="app-input" fill="outline" mode="md" label="Email address" labelPlacement="floating"
              formControlName="email" type="email" autocomplete="email" [errorText]="error('email')"></ion-input>
          </div>
        </div>

        <ion-button type="submit" expand="block" size="large" [disabled]="!canSave">Save changes</ion-button>
      </form>
    </ion-content>
  `,
  styles: [`
    ion-content { --background: var(--app-surface); }
    .page { padding-top: 24px; }
    .photo { display: flex; flex-direction: column; align-items: center; gap: 10px; }
    .avatar {
      position: relative; display: flex; align-items: center; justify-content: center; width: 104px; height: 104px;
      border-radius: 50%; background: var(--app-primary); color: #fff;
      font-family: var(--app-font-display); font-size: 36px; font-weight: 800;
    }
    .avatar img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
    .cam {
      position: absolute; right: -2px; bottom: -2px; display: flex; align-items: center; justify-content: center;
      width: 36px; height: 36px; border-radius: 50%; background: var(--app-text); color: #fff; font-size: 17px;
      border: 3px solid #fff; cursor: pointer;
    }
    .cam input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
    .remove { font-size: 13px; }
    .fields { display: flex; flex-direction: column; gap: 16px; margin: 28px 0; }
    ion-button { margin: 0; }
  `],
})
export class ProfilePage implements OnInit {
  form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2), Validators.maxLength(60)] }),
    phone: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
  });
  avatar?: string;
  private originalAvatar?: string;

  constructor(private userService: UserService, private global: GlobalService, private navCtrl: NavController) { }

  async ngOnInit() {
    await this.userService.load();
    const user = this.userService.snapshot;
    this.form.reset({ name: user?.name || '', phone: user?.phone || '', email: user?.email || '' });
    this.avatar = this.originalAvatar = user?.avatar;
  }

  get initials() {
    return initialsOf(this.form.controls.name.value) || '?';
  }

  get canSave() {
    return this.form.valid && (this.form.dirty || this.avatar !== this.originalAvatar);
  }

  error(field: 'name' | 'phone' | 'email'): string {
    const c = this.form.controls[field];
    if (!c.errors) return '';
    if (c.errors['required']) return 'This field is required';
    if (field === 'name') return 'Enter at least 2 characters';
    if (field === 'phone') return 'Enter a valid 10-digit mobile number';
    return 'Enter a valid email address';
  }

  pickPhoto(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.global.errorToast('Please choose an image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => this.shrink(reader.result as string).then(url => (this.avatar = url));
    reader.readAsDataURL(file);
  }

  removePhoto() {
    this.avatar = undefined;
  }

  /** Resize to 256px so the data URL stays small in local storage. */
  private shrink(dataUrl: string): Promise<string> {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const scale = Math.max(size / img.width, size / img.height);
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  async save() {
    this.form.markAllAsTouched();
    if (!this.canSave) return;
    const { name, phone, email } = this.form.getRawValue();
    await this.userService.update({ name: name.trim(), phone, email: email.trim(), avatar: this.avatar });
    this.global.toast('Profile updated');
    this.navCtrl.back();
  }
}

@NgModule({
  imports: [CommonModule, ReactiveFormsModule, IonicModule, ComponentsModule, RouterModule.forChild([{ path: '', component: ProfilePage }])],
  declarations: [ProfilePage],
})
export class ProfilePageModule {}
