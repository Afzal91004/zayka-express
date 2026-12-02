/**
 * Mock data for the frontend. Everything here is sample content for local
 * development; ApiService is the only consumer, so replacing it with real API
 * calls does not touch any UI code.
 */
import { Address } from '../models/address.model';
import { Coupon } from '../models/cart.model';
import { Category } from '../models/category.model';
import { Item, ItemOptionGroup } from '../models/item.model';
import { Restaurant } from '../models/restaurant.model';
import { Cuisine, Offer, User } from '../models/user.model';

/* ------------------------------------------------------------------ */
/* Restaurants                                                         */
/* ------------------------------------------------------------------ */

export const RESTAURANTS: Restaurant[] = [
  {
    uid: 'r-dum',
    name: 'Dum & Dastarkhwan',
    short_name: 'dum dastarkhwan',
    cover: 'assets/biryani.jpg',
    cuisines: ['Biryani', 'Mughlai', 'North Indian'],
    rating: 4.6,
    totalRating: 2140,
    delivery_time: 32,
    distance: 2.8,
    price: 450,
    address: 'Sector 17, Vashi',
    city: 'Navi Mumbai',
    minOrder: 149,
    description: 'Slow-cooked Hyderabadi-style dum biryani sealed in handi, with kebabs and Mughlai curries from a charcoal kitchen.',
    offers: [
      { code: 'FEAST120', title: 'Flat ₹120 off', description: 'On orders above ₹599' },
      { code: 'FREEDEL', title: 'Free delivery', description: 'On orders above ₹299' },
    ],
  },
  {
    uid: 'r-tandoor',
    name: 'Tandoor House',
    short_name: 'tandoor house',
    cover: 'assets/img1.jpg',
    cuisines: ['North Indian', 'Thali'],
    rating: 4.3,
    totalRating: 1385,
    delivery_time: 28,
    distance: 1.9,
    price: 350,
    address: 'Palm Beach Road, Sanpada',
    city: 'Navi Mumbai',
    minOrder: 99,
    description: 'Home-style Punjabi curries, clay-oven breads and generous thalis made fresh through the day.',
    offers: [
      { code: 'WELCOME50', title: '50% off up to ₹100', description: 'On your first order' },
    ],
  },
  {
    uid: 'r-udupi',
    name: 'Udupi Leaf',
    short_name: 'udupi leaf',
    cover: 'assets/dosa.jpeg',
    cuisines: ['South Indian'],
    rating: 4.4,
    totalRating: 986,
    delivery_time: 22,
    distance: 1.2,
    price: 250,
    address: 'Sector 9, Nerul',
    city: 'Navi Mumbai',
    minOrder: 99,
    pureVeg: true,
    description: 'Crisp dosas, fluffy idlis and freshly ground chutneys, served the Udupi way. 100% vegetarian kitchen.',
    offers: [
      { code: 'FREEDEL', title: 'Free delivery', description: 'On orders above ₹299' },
    ],
  },
  {
    uid: 'r-forno',
    name: 'Forno Rosso',
    short_name: 'forno rosso',
    cover: 'assets/imgs/pizza.jpg',
    cuisines: ['Pizza', 'Italian', 'Pasta'],
    rating: 4.5,
    totalRating: 1720,
    delivery_time: 35,
    distance: 3.6,
    price: 700,
    address: 'Sector 15, CBD Belapur',
    city: 'Navi Mumbai',
    minOrder: 199,
    description: 'Wood-fired Neapolitan-style pizzas with a 48-hour fermented dough, fresh pastas and salads.',
    offers: [
      { code: 'WELCOME50', title: '50% off up to ₹100', description: 'On your first order' },
      { code: 'FEAST120', title: 'Flat ₹120 off', description: 'On orders above ₹599' },
    ],
  },
  {
    uid: 'r-stack',
    name: 'Stack & Smash',
    short_name: 'stack smash',
    cover: 'assets/imgs/2.jpg',
    cuisines: ['Burgers', 'American'],
    rating: 4.2,
    totalRating: 864,
    delivery_time: 26,
    distance: 2.2,
    price: 500,
    address: 'Sector 19, Kopar Khairane',
    city: 'Navi Mumbai',
    minOrder: 149,
    description: 'Smashed-to-order burgers on toasted brioche, hand-cut fries and thick shakes.',
    offers: [
      { code: 'STACK20', title: '20% off up to ₹80', description: 'On all orders from Stack & Smash' },
    ],
  },
  {
    uid: 'r-chaat',
    name: 'Chai & Chaat Co.',
    short_name: 'chai chaat',
    cover: 'assets/samosa.jpg',
    cuisines: ['Street Food', 'Snacks'],
    rating: 4.1,
    totalRating: 612,
    delivery_time: 20,
    distance: 1.5,
    price: 200,
    address: 'Sector 5, Ghansoli',
    city: 'Navi Mumbai',
    minOrder: 79,
    pureVeg: true,
    description: 'Mumbai street-food favourites and cutting chai, made fresh in small batches.',
    offers: [],
  },
];

/* ------------------------------------------------------------------ */
/* Menus                                                               */
/* ------------------------------------------------------------------ */

export const CATEGORIES: Category[] = [
  { id: 'dum-biryani', name: 'Biryani', uid: 'r-dum' },
  { id: 'dum-kebabs', name: 'Kebabs & Starters', uid: 'r-dum' },
  { id: 'dum-mains', name: 'Platters & Breads', uid: 'r-dum' },

  { id: 'tan-curries', name: 'Curries', uid: 'r-tandoor' },
  { id: 'tan-thali', name: 'Thalis', uid: 'r-tandoor' },
  { id: 'tan-breads', name: 'Breads & Rice', uid: 'r-tandoor' },

  { id: 'udu-dosa', name: 'Dosas', uid: 'r-udupi' },
  { id: 'udu-tiffin', name: 'Idli & Vada', uid: 'r-udupi' },
  { id: 'udu-bev', name: 'Beverages', uid: 'r-udupi' },

  { id: 'for-pizza', name: 'Wood-fired Pizzas', uid: 'r-forno' },
  { id: 'for-pasta', name: 'Pasta', uid: 'r-forno' },
  { id: 'for-sides', name: 'Salads & Sides', uid: 'r-forno' },

  { id: 'stk-burgers', name: 'Burgers', uid: 'r-stack' },
  { id: 'stk-sides', name: 'Fries & Sides', uid: 'r-stack' },
  { id: 'stk-shakes', name: 'Shakes', uid: 'r-stack' },

  { id: 'cha-snacks', name: 'Snacks', uid: 'r-chaat' },
  { id: 'cha-chaat', name: 'Chaat', uid: 'r-chaat' },
  { id: 'cha-chai', name: 'Chai', uid: 'r-chaat' },
];

const biryaniOptions: ItemOptionGroup[] = [
  {
    id: 'portion', name: 'Portion', type: 'single', required: true,
    options: [
      { id: 'half', name: 'Half (serves 1)', price: 0 },
      { id: 'full', name: 'Full (serves 2)', price: 140 },
    ],
  },
  {
    id: 'addons', name: 'Add-ons', type: 'multiple', required: false, max: 3,
    options: [
      { id: 'raita', name: 'Burani raita', price: 30 },
      { id: 'salan', name: 'Mirchi ka salan', price: 25 },
      { id: 'egg', name: 'Boiled egg', price: 20 },
    ],
  },
];

const pizzaOptions: ItemOptionGroup[] = [
  {
    id: 'size', name: 'Size', type: 'single', required: true,
    options: [
      { id: 'reg', name: 'Regular · 8"', price: 0 },
      { id: 'med', name: 'Medium · 10"', price: 120 },
      { id: 'lrg', name: 'Large · 12"', price: 240 },
    ],
  },
  {
    id: 'crust', name: 'Crust', type: 'single', required: true,
    options: [
      { id: 'classic', name: 'Classic hand-tossed', price: 0 },
      { id: 'thin', name: 'Thin & crispy', price: 0 },
      { id: 'burst', name: 'Cheese burst', price: 79 },
    ],
  },
  {
    id: 'toppings', name: 'Extra toppings', type: 'multiple', required: false, max: 4,
    options: [
      { id: 'cheese', name: 'Extra mozzarella', price: 49 },
      { id: 'olives', name: 'Black olives', price: 35 },
      { id: 'jalapeno', name: 'Jalapeños', price: 35 },
      { id: 'mushroom', name: 'Mushrooms', price: 40 },
    ],
  },
];

const pastaOptions: ItemOptionGroup[] = [
  {
    id: 'addons', name: 'Add-ons', type: 'multiple', required: false, max: 2,
    options: [
      { id: 'garlic-bread', name: 'Garlic bread (2 pcs)', price: 79 },
      { id: 'parmesan', name: 'Extra parmesan', price: 39 },
    ],
  },
];

const burgerOptions: ItemOptionGroup[] = [
  {
    id: 'meal', name: 'Make it a meal', type: 'single', required: true,
    options: [
      { id: 'solo', name: 'Burger only', price: 0 },
      { id: 'meal', name: 'With fries & a cold drink', price: 99 },
    ],
  },
  {
    id: 'extras', name: 'Extras', type: 'multiple', required: false, max: 3,
    options: [
      { id: 'patty', name: 'Extra patty', price: 79 },
      { id: 'cheese', name: 'Cheese slice', price: 25 },
      { id: 'jalapeno', name: 'Pickled jalapeños', price: 20 },
    ],
  },
];

const dosaOptions: ItemOptionGroup[] = [
  {
    id: 'addons', name: 'Add-ons', type: 'multiple', required: false, max: 2,
    options: [
      { id: 'ghee', name: 'Ghee roast', price: 25 },
      { id: 'sambar', name: 'Extra sambar', price: 20 },
    ],
  },
];

export const ITEMS: Item[] = [
  /* Dum & Dastarkhwan */
  { id: 'dum-1', uid: 'r-dum', category_id: 'dum-biryani', name: 'Chicken Dum Biryani', price: 289, veg: false, status: true, bestseller: true, cover: 'assets/biryani.jpg', desc: 'Aged basmati and tender chicken layered with saffron, fried onions and mint, slow-cooked in a sealed handi.', customizations: biryaniOptions },
  { id: 'dum-2', uid: 'r-dum', category_id: 'dum-biryani', name: 'Mutton Dum Biryani', price: 389, veg: false, status: true, desc: 'Bone-in mutton marinated overnight, cooked dum-style with long-grain basmati.', customizations: biryaniOptions },
  { id: 'dum-3', uid: 'r-dum', category_id: 'dum-biryani', name: 'Subz Dum Biryani', price: 229, veg: true, status: true, desc: 'Seasonal vegetables and paneer layered with fragrant rice and whole spices.', customizations: biryaniOptions },
  { id: 'dum-4', uid: 'r-dum', category_id: 'dum-kebabs', name: 'Chicken Seekh Kebab', price: 249, veg: false, status: true, desc: 'Minced chicken with green chilli and coriander, chargrilled on skewers. 4 pieces.' },
  { id: 'dum-5', uid: 'r-dum', category_id: 'dum-kebabs', name: 'Paneer Malai Tikka', price: 229, veg: true, status: true, desc: 'Cottage cheese in a creamy cardamom marinade, finished in the tandoor. 6 pieces.' },
  { id: 'dum-6', uid: 'r-dum', category_id: 'dum-mains', name: 'Mughlai Feast Platter', price: 549, veg: false, status: true, bestseller: true, cover: 'assets/img3.jpg', desc: 'A sharing platter of biryani, butter chicken, seekh kebab, two rumali rotis and phirni.' },
  { id: 'dum-7', uid: 'r-dum', category_id: 'dum-mains', name: 'Rumali Roti', price: 35, veg: true, status: true, desc: 'Handkerchief-thin roti, griddled to order.' },

  /* Tandoor House */
  { id: 'tan-1', uid: 'r-tandoor', category_id: 'tan-curries', name: 'Paneer Butter Masala', price: 239, veg: true, status: true, bestseller: true, cover: 'assets/paneer.jpeg', desc: 'Soft paneer in a smoky tomato-cashew gravy finished with butter and kasuri methi.' },
  { id: 'tan-2', uid: 'r-tandoor', category_id: 'tan-curries', name: 'Dal Makhani', price: 199, veg: true, status: true, desc: 'Black lentils simmered overnight with butter and cream.' },
  { id: 'tan-3', uid: 'r-tandoor', category_id: 'tan-curries', name: 'Butter Chicken', price: 279, veg: false, status: true, desc: 'Tandoori chicken in a velvety makhani gravy.' },
  { id: 'tan-4', uid: 'r-tandoor', category_id: 'tan-thali', name: 'Deluxe Veg Thali', price: 299, veg: true, status: true, bestseller: true, desc: 'Paneer curry, dal makhani, seasonal sabzi, jeera rice, two butter naans, salad and gulab jamun.' },
  { id: 'tan-5', uid: 'r-tandoor', category_id: 'tan-breads', name: 'Butter Naan', price: 49, veg: true, status: true, cover: 'assets/naan.jpg', desc: 'Leavened bread from the clay oven, brushed with butter.', customizations: [
    { id: 'style', name: 'Style', type: 'single', required: true, options: [
      { id: 'butter', name: 'Butter', price: 0 },
      { id: 'garlic', name: 'Garlic butter', price: 15 },
    ] },
  ] },
  { id: 'tan-6', uid: 'r-tandoor', category_id: 'tan-breads', name: 'Jeera Rice', price: 149, veg: true, status: true, desc: 'Basmati tempered with cumin and ghee.' },

  /* Udupi Leaf */
  { id: 'udu-1', uid: 'r-udupi', category_id: 'udu-dosa', name: 'Masala Dosa', price: 119, veg: true, status: true, bestseller: true, cover: 'assets/dosa.jpeg', desc: 'Golden, crisp dosa with spiced potato filling, sambar and three chutneys.', customizations: dosaOptions },
  { id: 'udu-2', uid: 'r-udupi', category_id: 'udu-dosa', name: 'Mysore Masala Dosa', price: 139, veg: true, status: true, desc: 'Lined with fiery red chutney and filled with potato masala.', customizations: dosaOptions },
  { id: 'udu-3', uid: 'r-udupi', category_id: 'udu-dosa', name: 'Rava Onion Dosa', price: 129, veg: true, status: true, desc: 'Lacy semolina dosa with onions and green chilli.' },
  { id: 'udu-4', uid: 'r-udupi', category_id: 'udu-tiffin', name: 'Idli Sambar', price: 79, veg: true, status: true, desc: 'Three steamed rice cakes with sambar and coconut chutney.' },
  { id: 'udu-5', uid: 'r-udupi', category_id: 'udu-tiffin', name: 'Medu Vada', price: 89, veg: true, status: true, desc: 'Crisp lentil fritters with sambar. 2 pieces.' },
  { id: 'udu-6', uid: 'r-udupi', category_id: 'udu-bev', name: 'Filter Coffee', price: 49, veg: true, status: true, desc: 'Strong decoction with frothed milk, served in a dabarah.' },

  /* Forno Rosso */
  { id: 'for-1', uid: 'r-forno', category_id: 'for-pizza', name: 'Margherita', price: 329, veg: true, status: true, bestseller: true, cover: 'assets/pizza.jpg', desc: 'San Marzano tomato, fior di latte, fresh basil and extra-virgin olive oil.', customizations: pizzaOptions },
  { id: 'for-2', uid: 'r-forno', category_id: 'for-pizza', name: 'Paneer Tikka Pizza', price: 389, veg: true, status: true, bestseller: true, cover: 'assets/paneerpizza.jpg', desc: 'Tandoori paneer, bell peppers and red onion on a smoky tikka sauce.', customizations: pizzaOptions },
  { id: 'for-3', uid: 'r-forno', category_id: 'for-pizza', name: 'Pepperoni', price: 449, veg: false, status: true, desc: 'Chicken pepperoni, mozzarella and oregano.', customizations: pizzaOptions },
  { id: 'for-4', uid: 'r-forno', category_id: 'for-pasta', name: 'Penne Arrabbiata', price: 299, veg: true, status: true, cover: 'assets/imgs/pasta.jpg', desc: 'Penne in a spicy tomato and garlic sauce with basil.', customizations: pastaOptions },
  { id: 'for-5', uid: 'r-forno', category_id: 'for-pasta', name: 'Creamy Alfredo Penne', price: 329, veg: true, status: true, cover: 'assets/whitepasta.jpeg', desc: 'Penne tossed in parmesan cream with cracked black pepper.', customizations: pastaOptions },
  { id: 'for-6', uid: 'r-forno', category_id: 'for-sides', name: 'Caprese Salad', price: 249, veg: true, status: true, cover: 'assets/imgs/salad.jpg', desc: 'Tomato, fresh mozzarella and basil with balsamic glaze.' },
  { id: 'for-7', uid: 'r-forno', category_id: 'for-sides', name: 'Garlic Bread', price: 149, veg: true, status: true, desc: 'Toasted sourdough with garlic butter and herbs.' },

  /* Stack & Smash */
  { id: 'stk-1', uid: 'r-stack', category_id: 'stk-burgers', name: 'Classic Smash Burger', price: 249, veg: false, status: true, bestseller: true, cover: 'assets/imgs/1.jpg', desc: 'Smashed chicken patty, cheddar, pickles, onions and house sauce on brioche.', customizations: burgerOptions },
  { id: 'stk-2', uid: 'r-stack', category_id: 'stk-burgers', name: 'Double Cheese Smash', price: 329, veg: false, status: true, cover: 'assets/imgs/3.jpg', desc: 'Two patties, double cheddar, caramelised onions and smoky mayo.', customizations: burgerOptions },
  { id: 'stk-3', uid: 'r-stack', category_id: 'stk-burgers', name: 'Crispy Paneer Burger', price: 219, veg: true, status: true, desc: 'Crumb-fried paneer, slaw and chipotle mayo.', customizations: burgerOptions },
  { id: 'stk-4', uid: 'r-stack', category_id: 'stk-sides', name: 'Peri Peri Fries', price: 129, veg: true, status: true, desc: 'Hand-cut fries tossed in peri peri seasoning.' },
  { id: 'stk-5', uid: 'r-stack', category_id: 'stk-shakes', name: 'Belgian Chocolate Shake', price: 179, veg: true, status: true, desc: 'Thick shake with dark Belgian chocolate.' },

  /* Chai & Chaat Co. */
  { id: 'cha-1', uid: 'r-chaat', category_id: 'cha-snacks', name: 'Punjabi Samosa', price: 59, veg: true, status: true, bestseller: true, cover: 'assets/samosa.jpg', desc: 'Two flaky samosas with spiced potato and peas, mint and tamarind chutney.' },
  { id: 'cha-2', uid: 'r-chaat', category_id: 'cha-snacks', name: 'Veg Cutlet', price: 79, veg: true, status: true, cover: 'assets/cutlet.jpeg', desc: 'Crumb-coated vegetable patties with ketchup. 3 pieces.' },
  { id: 'cha-3', uid: 'r-chaat', category_id: 'cha-snacks', name: 'Pav Bhaji', price: 129, veg: true, status: true, desc: 'Buttery mashed-vegetable bhaji with two toasted pavs.' },
  { id: 'cha-4', uid: 'r-chaat', category_id: 'cha-chaat', name: 'Pani Puri', price: 69, veg: true, status: true, desc: 'Eight puris with spiced potato and tangy mint water.' },
  { id: 'cha-5', uid: 'r-chaat', category_id: 'cha-chaat', name: 'Sev Puri', price: 79, veg: true, status: true, desc: 'Crisp puris topped with potato, chutneys and sev.' },
  { id: 'cha-6', uid: 'r-chaat', category_id: 'cha-chai', name: 'Masala Chai', price: 39, veg: true, status: true, desc: 'Cutting chai brewed with ginger and cardamom.' },
];

/* ------------------------------------------------------------------ */
/* Offers, coupons, cuisines                                           */
/* ------------------------------------------------------------------ */

export const COUPONS: Coupon[] = [
  { code: 'WELCOME50', title: '50% off up to ₹100', description: 'On orders above ₹199', type: 'percent', value: 50, maxDiscount: 100, minOrder: 199 },
  { code: 'FREEDEL', title: 'Free delivery', description: 'On orders above ₹299', type: 'free_delivery', value: 0, minOrder: 299 },
  { code: 'FEAST120', title: 'Flat ₹120 off', description: 'On orders above ₹599', type: 'flat', value: 120, minOrder: 599 },
  { code: 'STACK20', title: '20% off up to ₹80', description: 'Only at Stack & Smash', type: 'percent', value: 20, maxDiscount: 80, minOrder: 0, restaurantId: 'r-stack' },
];

export const OFFERS: Offer[] = [
  { id: 'o1', code: 'WELCOME50', title: '50% off', subtitle: 'Up to ₹100 on orders above ₹199', cta: 'Order pizza', image: 'assets/paneerpizza.jpg', tone: 'orange', restaurantId: 'r-forno' },
  { id: 'o2', code: 'FEAST120', title: 'Flat ₹120 off', subtitle: 'Biryani feasts above ₹599', cta: 'Explore biryani', image: 'assets/biryani.jpg', tone: 'ink', restaurantId: 'r-dum' },
  { id: 'o3', code: 'FREEDEL', title: 'Free delivery', subtitle: 'On every order above ₹299', cta: 'Order curries', image: 'assets/naan.jpg', tone: 'green', restaurantId: 'r-tandoor' },
];

export const CUISINES: Cuisine[] = [
  { name: 'Biryani', image: 'assets/biryani.jpg' },
  { name: 'Pizza', image: 'assets/pizza.jpg' },
  { name: 'Burgers', image: 'assets/imgs/1.jpg' },
  { name: 'South Indian', image: 'assets/dosa.jpeg' },
  { name: 'North Indian', image: 'assets/paneer.jpeg' },
  { name: 'Street Food', image: 'assets/samosa.jpg' },
  { name: 'Pasta', image: 'assets/whitepasta.jpeg' },
];

export const POPULAR_SEARCHES = ['Biryani', 'Pizza', 'Masala Dosa', 'Burger', 'Paneer', 'Samosa'];

/* ------------------------------------------------------------------ */
/* Seed user data (sample values — never real personal data)           */
/* ------------------------------------------------------------------ */

export const SEED_USER: User = {
  name: 'Aarav Mehta',
  phone: '9876543210',
  email: 'aarav.mehta@example.com',
};

export const SEED_ADDRESSES: Address[] = [
  {
    id: 'addr-home',
    type: 'home',
    title: 'Home',
    house: 'Flat 302, Sea Breeze CHS',
    landmark: 'Near Inorbit Mall',
    address: 'Sector 30A, Vashi, Navi Mumbai 400703',
    lat: 19.0657,
    lng: 72.9988,
    isDefault: true,
  },
  {
    id: 'addr-work',
    type: 'work',
    title: 'Work',
    house: 'Office 1104, Tower B',
    landmark: 'Opposite Airoli station',
    address: 'Thane–Belapur Road, Airoli, Navi Mumbai 400708',
    lat: 19.159,
    lng: 72.9986,
  },
];
