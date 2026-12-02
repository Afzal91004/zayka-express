import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { ComponentsModule } from 'src/app/components/components.module';
import { EditAddressPageRoutingModule } from './edit-address-routing.module';
import { EditAddressPage } from './edit-address.page';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    EditAddressPageRoutingModule,
    ComponentsModule,
  ],
  declarations: [EditAddressPage],
})
export class EditAddressPageModule {}
