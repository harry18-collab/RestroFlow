import type { CustomerMenuItem } from '../types'

export interface MenuDisplayGroup { id: string; label: string }

export const menuDisplayGroups: MenuDisplayGroup[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'starters-snacks', label: 'Starters & Snacks' },
  { id: 'soups', label: 'Soups' },
  { id: 'salads', label: 'Salads & Raitas' },
  { id: 'chinese', label: 'Chinese' },
  { id: 'sandwiches', label: 'Sandwiches' },
  { id: 'main-course', label: 'Main Course' },
  { id: 'breads', label: 'Breads' },
  { id: 'rice-biryani', label: 'Rice & Biryani' },
  { id: 'pizza-pasta', label: 'Pizza & Pasta' },
  { id: 'beverages', label: 'Beverages' },
  { id: 'desserts', label: 'Desserts' },
  { id: 'other', label: 'Other' },
]

const chineseStarterIds = new Set([
  'one-kick-starter-chilly-paneer',
  'one-kick-starter-chilly-manchurian',
  'one-kick-starter-veg-spring-roll',
  'one-kick-starter-chilly-chicken',
])
const breadIds = new Set([
  'breads-rice-tandoori-roti', 'breads-rice-butter-tandoori-roti', 'breads-rice-missi-roti',
  'breads-rice-lachcha-parantha', 'breads-rice-plain-naan', 'breads-rice-butter-naan', 'breads-rice-tawa-roti',
])
const riceIds = new Set(['breads-rice-jeera-rice', 'breads-rice-veg-pulav', 'breads-rice-veg-biryani'])

export function getMenuDisplayGroupId(item: CustomerMenuItem): string {
  if (item.categoryId === 'one-kick-starter') return chineseStarterIds.has(item.id) ? 'chinese' : 'starters-snacks'
  if (item.categoryId === 'breads-rice') {
    if (breadIds.has(item.id)) return 'breads'
    if (riceIds.has(item.id)) return 'rice-biryani'
    return 'other'
  }

  const groupByCategory: Record<string, string> = {
    'all-day-breakfast': 'breakfast',
    soup: 'soups',
    'salads-raitas': 'salads',
    'cruise-mode-sandwiches': 'sandwiches',
    'main-course-vegetarian': 'main-course',
    'main-course-non-vegetarian': 'main-course',
    'wheel-o-pizzas': 'pizza-pasta',
    'smooth-ride-pastas': 'pizza-pasta',
    'coarse-grind-coffees': 'beverages',
    'crushed-beans-cold-coffees': 'beverages',
    'soaked-leaves-teas': 'beverages',
    'full-throttle-shakes-smoothie': 'beverages',
    'thirst-quenchers-coolers': 'beverages',
    'boost-ups-ice-creams': 'desserts',
  }
  return groupByCategory[item.categoryId] ?? 'other'
}

export function groupMenuItems(items: CustomerMenuItem[]) {
  return menuDisplayGroups
    .map((group) => ({ ...group, items: items.filter((item) => getMenuDisplayGroupId(item) === group.id) }))
    .filter((group) => group.items.length > 0)
}
