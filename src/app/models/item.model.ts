export interface ItemOption {
  id: string;
  name: string;
  /** Extra cost over the base price. */
  price: number;
}

export interface ItemOptionGroup {
  id: string;
  name: string;
  /** 'single' renders radios, 'multiple' renders checkboxes. */
  type: 'single' | 'multiple';
  required: boolean;
  /** Maximum selections for 'multiple' groups. */
  max?: number;
  options: ItemOption[];
}

export interface Item {
  id: string;
  category_id: string;
  /** Restaurant id. */
  uid: string;
  name: string;
  desc: string;
  price: number;
  veg: boolean;
  /** Optional: many menus list dishes without photos. */
  cover?: string;
  rating?: number;
  status: boolean;
  bestseller?: boolean;
  customizations?: ItemOptionGroup[];
}

/** A chosen option, denormalised so carts and orders stay readable without the menu. */
export interface SelectedOption {
  groupId: string;
  groupName: string;
  optionId: string;
  name: string;
  price: number;
}
