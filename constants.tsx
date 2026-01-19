
import { Product } from './types';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Teak Heritage Dining Table',
    category: 'Furniture',
    price: 45000,
    originalPrice: 55000,
    description: 'A hand-carved dining table made from sustainably sourced Indonesian Teak. Known for its exceptional durability and natural resistance to decay, this table features deep golden grains and a smooth, oil-finished surface.',
    image: 'https://images.unsplash.com/photo-1577146333195-b5049d9219c2?auto=format&fit=crop&q=80&w=800',
    woodType: 'Teak',
    rating: 4.8,
    reviewCount: 124,
    isAssured: true,
    specifications: [
      { label: 'Janka Hardness', value: '1,155 lbf' },
      { label: 'Dimensions', value: '72"L x 36"W x 30"H' },
      { label: 'Finish', value: 'Natural Linseed Oil' },
      { label: 'Weight', value: '45 Kg' }
    ],
    reviews: [
      { id: 'r1', user: 'Amit K.', rating: 5, comment: 'Absolutely stunning. The grain pattern is even better in person.', date: '2 days ago' },
      { id: 'r2', user: 'Sarah M.', rating: 4, comment: 'Heavy and sturdy. Needs two people to assemble.', date: '1 week ago' }
    ]
  },
  {
    id: '2',
    name: 'Artisan Walnut Serving Bowl',
    category: 'Kitchen',
    price: 3200,
    originalPrice: 4000,
    description: 'Perfectly smooth walnut bowl, treated with organic food-safe oils. Each piece is unique, showing the distinct dark heartwood of the walnut tree.',
    image: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&q=80&w=800',
    woodType: 'Walnut',
    rating: 4.5,
    reviewCount: 89,
    specifications: [
      { label: 'Diameter', value: '12 inches' },
      { label: 'Care', value: 'Hand wash only' },
      { label: 'Material', value: 'Black Walnut' }
    ]
  },
  {
    id: '3',
    name: 'Minimalist White Oak Mirror',
    category: 'Decor',
    price: 12500,
    description: 'Full-length mirror with a robust white oak frame and sleek natural finish. White Oak is prized for its strength and beautiful ray fleck patterns.',
    image: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&q=80&w=800',
    woodType: 'Oak',
    rating: 4.9,
    reviewCount: 56,
    isAssured: true,
    specifications: [
      { label: 'Height', value: '6 feet' },
      { label: 'Mount', value: 'Wall or Floor' },
      { label: 'Frame Width', value: '3 inches' }
    ]
  },
  {
    id: '4',
    name: 'Floating Cherry Wood Shelf',
    category: 'Furniture',
    price: 8900,
    originalPrice: 10500,
    description: 'Floating shelf crafted from rare pinkish cherry wood, highlighting natural grain. Cherry wood patinas beautifully over time, darkening to a rich reddish-brown.',
    image: 'https://images.unsplash.com/photo-1594913785162-e6785b49dea3?auto=format&fit=crop&q=80&w=800',
    woodType: 'Cherry',
    rating: 4.2,
    reviewCount: 310,
    specifications: [
      { label: 'Load Capacity', value: '15 Kg' },
      { label: 'Mounting Hardware', value: 'Included' },
      { label: 'Wood Grade', value: 'A+' }
    ]
  }
];

export const CATEGORIES: string[] = ['All', 'Furniture', 'Kitchen', 'Decor'];
export const WOOD_TYPES: string[] = ['Teak', 'Walnut', 'Oak', 'Cherry', 'Ebony', 'Pine', 'Mahogany', 'Maple'];
