import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { IonicModule } from '@ionic/angular';

import { EditAddressPageModule } from './edit-address.module';
import { EditAddressPage } from './edit-address.page';

describe('EditAddressPage', () => {
  let component: EditAddressPage;
  let fixture: ComponentFixture<EditAddressPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [EditAddressPageModule, IonicModule.forRoot(), RouterTestingModule, HttpClientTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(EditAddressPage);
    component = fixture.componentInstance;
    // Not rendered: the map would load the Google Maps script.
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
