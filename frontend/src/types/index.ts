export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  sortOrder: number;
  isActive: number;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  price: number;
  categoryId: string;
  isAvailable: number;
  isActive: number;
  tags?: string; // JSON array string
  ingredients?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryType: 'delivery' | 'pickup';
  deliveryAddress?: string;
  deliveryStreet?: string;
  deliveryNumber?: string;
  deliveryInstructions?: string;
  latitude?: number;
  longitude?: number;
  mapUrl?: string;
  deliveryCost: number;
  notes?: string;
  subtotal: number;
  total: number;
  paymentMethod: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'on_way' | 'delivered' | 'cancelled';
  paymentReference?: string;
  paymentInstructions?: string;
  mercadoPagoPreferenceId?: string;
  items?: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface EventRequest {
  id: string;
  requestCode: string;
  name: string;
  phone: string;
  email: string;
  eventType: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  location: string;
  guestsCount: number;
  serviceType: string;
  notes?: string;
  status: 'nueva' | 'pendiente' | 'contactado' | 'presupuesto_enviado' | 'confirmado' | 'finalizado' | 'cancelado';
  createdAt: string;
  updatedAt: string;
}

export interface EventReservation {
  id: string;
  eventRequestId: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  status: 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  confirmedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt?: string;
  createdAt: string;
  updatedAt: string;
  orders?: Order[];
}

export interface BusinessSettings {
  [key: string]: string;
}

export interface PaymentMethod {
  id: string;
  code: string;
  name: string;
  description?: string;
  isActive: number;
  instructions?: string;
  configJson?: string;
}

export interface DeliverySetting {
  id: string;
  name: string;
  type: 'delivery' | 'pickup';
  price: number;
  minOrderAmount: number;
  isActive: number;
  description?: string;
}

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  isRead: number;
  metadata?: string;
  createdAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
}
