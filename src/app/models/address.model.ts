export type AddressType = 'home' | 'work' | 'other';

export interface Address {
  id: string;
  type: AddressType;
  /** Display label, e.g. "Home", "Work", "Mom's place". */
  title: string;
  house: string;
  landmark?: string;
  /** Area / street line (from the map or typed in). */
  address: string;
  lat?: number;
  lng?: number;
  isDefault?: boolean;
}
