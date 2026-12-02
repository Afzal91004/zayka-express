import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { AddressType } from 'src/app/models/address.model';
import { AddressInput, AddressService } from 'src/app/services/address/address.service';
import { GlobalService } from 'src/app/services/global/global.service';

interface MapLocation {
  lat: number;
  lng: number;
  address?: string;
  location_name?: string;
}

@Component({
  selector: 'app-edit-address',
  templateUrl: './edit-address.page.html',
  styleUrls: ['./edit-address.page.scss'],
})
export class EditAddressPage implements OnInit {

  readonly types: { id: AddressType; label: string; icon: string }[] = [
    { id: 'home', label: 'Home', icon: 'home-outline' },
    { id: 'work', label: 'Work', icon: 'briefcase-outline' },
    { id: 'other', label: 'Other', icon: 'location-outline' },
  ];

  form = new FormGroup({
    type: new FormControl<AddressType>('home', { nonNullable: true }),
    label: new FormControl('', { nonNullable: true }),
    house: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(80)] }),
    landmark: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(80)] }),
    area: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(160)] }),
  });

  id: string | null = null;
  /** Select this address for delivery after saving (when opened from the cart). */
  selectAfterSave = false;
  center: { lat: number; lng: number } | undefined;
  update = false;
  location: MapLocation | null = null;
  locating = true;
  saving = false;
  /** Render the map only after we know whether we are editing (so it gets the right centre). */
  ready = false;

  constructor(
    private route: ActivatedRoute,
    private navCtrl: NavController,
    private addressService: AddressService,
    private global: GlobalService,
  ) { }

  async ngOnInit() {
    await this.addressService.load();
    const params = this.route.snapshot.queryParamMap;
    this.id = params.get('id');
    this.selectAfterSave = params.has('select');

    const existing = this.id ? this.addressService.getById(this.id) : undefined;
    if (existing) {
      this.update = true;
      this.form.reset({
        type: existing.type,
        label: existing.type === 'other' ? existing.title : '',
        house: existing.house,
        landmark: existing.landmark || '',
        area: existing.address,
      });
      if (existing.lat && existing.lng) {
        this.center = { lat: existing.lat, lng: existing.lng };
        this.location = { lat: existing.lat, lng: existing.lng, address: existing.address, location_name: existing.title };
      }
      this.locating = false;
    }
    this.applyLabelRule();
    this.ready = true;
    // If the map never resolves a location (no key / offline / denied), stop showing "Finding…".
    setTimeout(() => (this.locating = false), 8000);
  }

  get title() {
    return this.update ? 'Edit address' : 'Add new address';
  }

  chooseType(type: AddressType) {
    this.form.controls.type.setValue(type);
    this.form.markAsDirty();
    this.applyLabelRule();
  }

  /** A custom label is required only for "Other". */
  private applyLabelRule() {
    const label = this.form.controls.label;
    if (this.form.controls.type.value === 'other') label.setValidators([Validators.required, Validators.maxLength(30)]);
    else label.clearValidators();
    label.updateValueAndValidity();
  }

  /** Called by the map when the pin settles and the address is resolved. */
  onLocation(loc: MapLocation) {
    this.location = loc;
    this.locating = false;
    if (loc.address) {
      this.form.controls.area.setValue(loc.address);
      this.form.controls.area.markAsDirty();
    }
  }

  error(field: 'house' | 'area' | 'label') {
    const c = this.form.controls[field];
    if (!c.errors) return '';
    if (c.errors['required']) return 'This field is required';
    return 'This is too long';
  }

  async save() {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving) return;
    this.saving = true;
    const v = this.form.getRawValue();
    const input: AddressInput = {
      type: v.type,
      title: v.type === 'other' ? v.label.trim() : v.type === 'home' ? 'Home' : 'Work',
      house: v.house.trim(),
      landmark: v.landmark.trim() || undefined,
      address: v.area.trim(),
      lat: this.location?.lat,
      lng: this.location?.lng,
    };
    try {
      let id = this.id;
      if (this.update && id) {
        this.addressService.update(id, input);
      } else {
        id = this.addressService.add(input).id;
      }
      if (this.selectAfterSave && id) this.addressService.select(id);
      this.global.toast(this.update ? 'Address updated' : 'Address saved');
      this.navCtrl.back();
    } catch {
      this.global.errorToast('Could not save this address. Please try again.');
    } finally {
      this.saving = false;
    }
  }
}
