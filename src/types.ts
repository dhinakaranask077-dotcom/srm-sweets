export type Category = 'all' | 'sweets' | 'cakes' | 'combos';

export interface ProductOption {
  label: string;
  price: number; // actual price for this option
  weightGrams?: number;
  sizeKg?: number;
}

export interface Product {
  id: string;
  name: string;
  tamilName: string;
  category: Exclude<Category, 'all'>;
  description: string;
  tamilDescription: string;
  rating: number;
  reviewsCount: number;
  image: string;
  isBestSeller?: boolean;
  isVeg: boolean;
  options: ProductOption[];
}

export interface CartItem {
  id: string; // combination of productId and optionLabel
  product: Product;
  selectedOption: ProductOption;
  quantity: number;
  customNote?: string;
}

export interface OrderDetails {
  name: string;
  phone: string;
  address: string;
  deliveryDate: string;
  deliveryTime: string;
  paymentMethod: 'upi' | 'card' | 'cod';
  cardNumber?: string;
  cardExpiry?: string;
  cardCvv?: string;
  upiId?: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  details: OrderDetails;
  subtotal: number;
  tax: number;
  deliveryFee: number;
  total: number;
  status: 'pending' | 'preparing' | 'dispatched' | 'delivered';
  createdAt: string;
}
