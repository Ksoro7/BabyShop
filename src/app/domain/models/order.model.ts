import { CartItem } from './cart-item.model';
import { OrderStatus } from '../enums/order-status.enum';
import { DeliveryOption } from '../enums/delivery-option.enum';

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  status: OrderStatus;
  deliveryOption: DeliveryOption;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
