import type { CustomerMenuItem, MenuCategory } from '../types'

export const menuCategories: MenuCategory[] = [
  { id: 'coarse-grind-coffees', name: 'Coarse Grind Coffees', description: '' },
  { id: 'crushed-beans-cold-coffees', name: 'Crushed Beans Cold Coffees', description: '' },
  { id: 'soaked-leaves-teas', name: 'Soaked Leaves Teas', description: '' },
  { id: 'full-throttle-shakes-smoothie', name: 'Full Throttle Shakes & Smoothie', description: '' },
  { id: 'thirst-quenchers-coolers', name: 'Thirst Quenchers Coolers', description: '' },
  { id: 'all-day-breakfast', name: 'All Day Breakfast', description: '' },
  { id: 'one-kick-starter', name: 'One Kick Starter', description: '' },
  { id: 'wheel-o-pizzas', name: 'Wheel-o-Pizzas', description: '' },
  { id: 'soup', name: 'Soup', description: '' },
  { id: 'salads-raitas', name: 'Salads & Raitas', description: '' },
  { id: 'cruise-mode-sandwiches', name: 'Cruise Mode Sandwiches', description: '' },
  { id: 'smooth-ride-pastas', name: 'Smooth Ride Pastas', description: '' },
  { id: 'main-course-vegetarian', name: 'Main Course — Vegetarian', description: '' },
  { id: 'main-course-non-vegetarian', name: 'Main Course — Non-Vegetarian', description: '' },
  { id: 'breads-rice', name: 'Breads & Rice', description: '' },
  { id: 'boost-ups-ice-creams', name: 'Boost Ups Ice Creams', description: '' },
]

type MenuSeed = { name: string; price: number; foodType?: 'veg' | 'non-veg' }
const catalogue: Record<string, MenuSeed[]> = {
  'coarse-grind-coffees': [
    { name: 'Espresso', price: 120 }, { name: 'Cappuccino', price: 120 }, { name: 'Café Mocha', price: 130 },
  ],
  'crushed-beans-cold-coffees': [
    { name: 'Dark Frappe', price: 120 }, { name: 'Frappuccino', price: 140 }, { name: 'Cold Brew', price: 140 },
  ],
  'soaked-leaves-teas': [
    { name: 'Masala Tea', price: 50 }, { name: 'Black Tea / Green Tea', price: 90 },
  ],
  'full-throttle-shakes-smoothie': [
    { name: 'Oreo Cheese Cake', price: 150 }, { name: 'Black Forest Shake', price: 150 },
    { name: 'Strawberry Short Cake Shake', price: 150 }, { name: 'Tropical Smoothie (Mango, Orange, Pineapple)', price: 150 },
  ],
  'thirst-quenchers-coolers': [
    { name: 'Riders Punch', price: 120 }, { name: 'Cranberry Cutie', price: 120 }, { name: 'Virgin Mojito', price: 120 },
    { name: 'Lemonade Punch', price: 90 }, { name: 'Iced Tea', price: 90 }, { name: 'Aerated Drinks', price: 70 },
    { name: 'Bottled Water', price: 30 }, { name: 'Energy Drink', price: 180 }, { name: 'Ice Bucket', price: 50 },
    { name: 'Fresh Lime Soda', price: 100 },
  ],
  'all-day-breakfast': [
    { name: 'Plain Maggi', price: 120 }, { name: 'Maggi Masala Noodles', price: 130 },
    { name: 'Srilankan Omelette', price: 135, foodType: 'non-veg' }, { name: 'Hash Brown Omelette', price: 150, foodType: 'non-veg' },
  ],
  'one-kick-starter': [
    { name: 'Paneer Tikka', price: 250 }, { name: 'Cheese Chilli Toast', price: 120 }, { name: 'French Fries', price: 120 },
    { name: 'Masala French Fries', price: 130 }, { name: 'Paneer Pakoda', price: 150 }, { name: 'Mix Pakoda', price: 150 },
    { name: 'Garlic Pops', price: 140 }, { name: 'Peanut Masala', price: 130 }, { name: 'Papad Roasted', price: 35 },
    { name: 'Papad Masala', price: 50 }, { name: 'Chilly Paneer', price: 250 }, { name: 'Chilly Manchurian', price: 250 },
    { name: 'Veg Spring Roll', price: 200 }, { name: 'Chicken Tikka', price: 300, foodType: 'non-veg' },
    { name: 'Chicken Tandoori (Half)', price: 320, foodType: 'non-veg' }, { name: 'Chilly Chicken', price: 280, foodType: 'non-veg' },
    { name: 'Chicken Nuggets', price: 280, foodType: 'non-veg' }, { name: 'Chicken Seekh Kebab', price: 340, foodType: 'non-veg' },
  ],
  'wheel-o-pizzas': [
    { name: 'Supreme Pizza', price: 250 }, { name: 'Deluxe Pizza', price: 260 }, { name: 'Spicy Veg Pizza', price: 270 },
  ],
  soup: [
    { name: 'Cream of Tomato', price: 120 }, { name: 'Cream of Mushroom', price: 130 }, { name: 'Sweet Corn Soup', price: 130 },
  ],
  'salads-raitas': [
    { name: 'Onion Salad', price: 80 }, { name: 'Kuchumber Salad', price: 100 }, { name: 'Boondi Raita', price: 120 },
    { name: 'Veg Raita', price: 130 }, { name: 'Pineapple Raita', price: 150 },
  ],
  'cruise-mode-sandwiches': [
    { name: 'Veg Delight Sandwich', price: 130 }, { name: 'Grill N Cheese Sandwich', price: 140 },
    { name: 'Tomato Cheese Sandwich', price: 160 }, { name: 'Veg Clubbed Sandwich', price: 170 },
  ],
  'smooth-ride-pastas': [
    { name: 'Tandoori Pasta', price: 240 }, { name: 'Italian Hot Pasta', price: 245 },
    { name: 'Penne Tomatino Pasta', price: 265 }, { name: 'Golden Delight Pasta', price: 270 },
  ],
  'main-course-vegetarian': [
    { name: 'Dal Tadka', price: 210 }, { name: 'Dal Fry', price: 200 }, { name: 'Dal Makhani', price: 230 },
    { name: 'Amritsari Kadai Paneer', price: 320 }, { name: 'Shahi Paneer', price: 320 }, { name: 'Paneer Butter Masala', price: 320 },
    { name: 'Malai Kofta', price: 330 }, { name: 'Matar Mushroom Curry', price: 320 }, { name: 'Kadai Mushroom Masala', price: 330 },
    { name: 'Mixed Veg', price: 300 }, { name: 'Methi Matar Malai', price: 320 }, { name: 'Malai Pyaj', price: 250 },
  ],
  'main-course-non-vegetarian': [
    { name: 'Kadai Chicken', price: 450, foodType: 'non-veg' }, { name: 'Butter Chicken', price: 450, foodType: 'non-veg' },
    { name: 'Chicken Tikka Masala', price: 450, foodType: 'non-veg' }, { name: 'Chicken Curry', price: 400, foodType: 'non-veg' },
    { name: 'Egg Curry', price: 220, foodType: 'non-veg' },
  ],
  'breads-rice': [
    { name: 'Tandoori Roti', price: 30 }, { name: 'Butter Tandoori Roti', price: 35 }, { name: 'Missi Roti', price: 70 },
    { name: 'Lachcha Parantha', price: 70 }, { name: 'Plain Naan', price: 60 }, { name: 'Butter Naan', price: 70 },
    { name: 'Tawa Roti', price: 20 }, { name: 'Jeera Rice', price: 150 }, { name: 'Veg Pulav', price: 200 }, { name: 'Veg Biryani', price: 250 },
  ],
  'boost-ups-ice-creams': [
    { name: 'Chocolate', price: 60 }, { name: 'Butter Scotch', price: 60 }, { name: 'Vanilla', price: 60 },
    { name: 'Pineapple', price: 60 }, { name: 'Strawberry', price: 60 }, { name: 'Blackcurrant', price: 60 },
  ],
}

function stableId(categoryId: string, name: string) {
  const slug = name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  return `${categoryId}-${slug}`
}

export const actualMenuCatalogue: CustomerMenuItem[] = menuCategories.flatMap((category) =>
  (catalogue[category.id] ?? []).map(({ name, price, foodType = 'veg' }) => ({
    id: stableId(category.id, name), categoryId: category.id, category: category.name, name, description: '', price,
    foodType, isVegetarian: foodType === 'veg', available: true, isActive: true, addons: [],
  })),
)
