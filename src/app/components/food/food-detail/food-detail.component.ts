import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Item, ItemOption, ItemOptionGroup, SelectedOption } from 'src/app/models/item.model';
import { Restaurant } from 'src/app/models/restaurant.model';
import { round2 } from 'src/app/utils/bill';

/**
 * Food details & customisation sheet. Dismisses with
 * { selections, quantity } when the user taps "Add", otherwise undefined.
 */
@Component({
  selector: 'app-food-detail',
  templateUrl: './food-detail.component.html',
  styleUrls: ['./food-detail.component.scss'],
})
export class FoodDetailComponent implements OnInit {
  @Input() item: Item;
  @Input() restaurant: Restaurant;

  quantity = 1;
  /** groupId -> selected option ids */
  chosen: Record<string, string[]> = {};
  showErrors = false;

  constructor(private modalCtrl: ModalController) { }

  ngOnInit() {
    // Pre-select the first option of required single-choice groups.
    for (const group of this.groups) {
      this.chosen[group.id] = group.type === 'single' && group.required ? [group.options[0].id] : [];
    }
  }

  get groups(): ItemOptionGroup[] {
    return this.item?.customizations || [];
  }

  isChosen(group: ItemOptionGroup, option: ItemOption) {
    return this.chosen[group.id]?.includes(option.id);
  }

  isDisabled(group: ItemOptionGroup, option: ItemOption) {
    return group.type === 'multiple'
      && !!group.max
      && !this.isChosen(group, option)
      && this.chosen[group.id].length >= group.max;
  }

  toggle(group: ItemOptionGroup, option: ItemOption) {
    if (this.isDisabled(group, option)) return;
    const current = this.chosen[group.id] || [];
    if (group.type === 'single') {
      this.chosen[group.id] = group.required || !current.includes(option.id) ? [option.id] : [];
    } else {
      this.chosen[group.id] = current.includes(option.id)
        ? current.filter(id => id !== option.id)
        : [...current, option.id];
    }
  }

  groupHint(group: ItemOptionGroup) {
    if (group.type === 'single') return group.required ? 'Required · choose 1' : 'Optional';
    return group.max ? `Optional · up to ${group.max}` : 'Optional';
  }

  get missingGroups(): ItemOptionGroup[] {
    return this.groups.filter(g => g.required && !this.chosen[g.id]?.length);
  }

  get selections(): SelectedOption[] {
    const out: SelectedOption[] = [];
    for (const group of this.groups) {
      for (const id of this.chosen[group.id] || []) {
        const option = group.options.find(o => o.id === id);
        if (option) {
          out.push({ groupId: group.id, groupName: group.name, optionId: option.id, name: option.name, price: option.price });
        }
      }
    }
    return out;
  }

  get unitPrice() {
    return round2((this.item?.price || 0) + this.selections.reduce((s, o) => s + o.price, 0));
  }

  get total() {
    return round2(this.unitPrice * this.quantity);
  }

  increment() {
    this.quantity++;
  }

  decrement() {
    if (this.quantity > 1) this.quantity--;
  }

  close() {
    this.modalCtrl.dismiss();
  }

  confirm() {
    if (this.missingGroups.length) {
      this.showErrors = true;
      return;
    }
    this.modalCtrl.dismiss({ selections: this.selections, quantity: this.quantity }, 'confirm');
  }
}
