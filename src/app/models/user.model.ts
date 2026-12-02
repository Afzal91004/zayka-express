export interface User {
  name: string;
  phone: string;
  email: string;
  /** Data URL or remote URL. Falls back to initials. */
  avatar?: string;
}

export interface Offer {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  cta: string;
  image: string;
  tone: 'orange' | 'green' | 'ink';
  /** Optional restaurant the CTA opens. */
  restaurantId?: string;
}

export interface Cuisine {
  name: string;
  image: string;
}
