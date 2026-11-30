import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

// 1. Users (Admins and Staff)
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  role: text('role').notNull().default('admin'), // 'admin' | 'staff'
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 2. Categories
export const categories = sqliteTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  imageUrl: text('image_url'),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: integer('is_active').notNull().default(1),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 3. Products (Cocktails)
export const products = sqliteTable('products', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull(),
  description: text('description').notNull(),
  imageUrl: text('image_url').notNull(),
  price: real('price').notNull(),
  categoryId: text('category_id').notNull().references(() => categories.id),
  isAvailable: integer('is_available').notNull().default(1),
  isActive: integer('is_active').notNull().default(1),
  tags: text('tags'), // JSON string array, e.g. '["Más vendido", "Recomendado"]'
  ingredients: text('ingredients'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 4. Customers
export const customers = sqliteTable('customers', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  email: text('email'),
  address: text('address'),
  totalOrders: integer('total_orders').notNull().default(0),
  totalSpent: real('total_spent').notNull().default(0),
  lastOrderAt: text('last_order_at'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 5. Orders
export const orders = sqliteTable('orders', {
  id: text('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  customerId: text('customer_id').references(() => customers.id),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  customerEmail: text('customer_email'),
  deliveryType: text('delivery_type').notNull(), // 'delivery' | 'pickup'
  deliveryAddress: text('delivery_address'),
  deliveryStreet: text('delivery_street'),
  deliveryNumber: text('delivery_number'),
  deliveryInstructions: text('delivery_instructions'),
  latitude: real('latitude'),
  longitude: real('longitude'),
  mapUrl: text('map_url'),
  deliveryCost: real('delivery_cost').notNull().default(0),
  notes: text('notes'),
  subtotal: real('subtotal').notNull(),
  total: real('total').notNull(),
  paymentMethod: text('payment_method').notNull(), // 'transfer' | 'cash' | 'mercadopago'
  paymentStatus: text('payment_status').notNull().default('pending'), // 'pending' | 'paid' | 'failed' | 'refunded'
  status: text('status').notNull().default('pending'), // 'pending' | 'confirmed' | 'preparing' | 'ready' | 'on_way' | 'delivered' | 'cancelled'
  paymentReference: text('payment_reference'),
  mercadoPagoPreferenceId: text('mp_preference_id'),
  mercadoPagoPaymentId: text('mp_payment_id'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 6. Order Items
export const orderItems = sqliteTable('order_items', {
  id: text('id').primaryKey(),
  orderId: text('order_id').notNull().references(() => orders.id),
  productId: text('product_id').notNull().references(() => products.id),
  productName: text('product_name').notNull(),
  unitPrice: real('unit_price').notNull(),
  quantity: integer('quantity').notNull(),
  subtotal: real('subtotal').notNull(),
});

// 7. Event Requests
export const eventRequests = sqliteTable('event_requests', {
  id: text('id').primaryKey(),
  requestCode: text('request_code').notNull().unique(),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  email: text('email').notNull(),
  eventType: text('event_type').notNull(), // 'Cumpleaños' | 'Casamiento' | 'Empresarial' | etc.
  eventDate: text('event_date').notNull(), // YYYY-MM-DD
  startTime: text('start_time').notNull(), // HH:mm
  endTime: text('end_time').notNull(),     // HH:mm
  location: text('location').notNull(),
  guestsCount: integer('guests_count').notNull(),
  serviceType: text('service_type').notNull(), // 'Barra Libre Clásica' | 'Barra Premium' | etc.
  notes: text('notes'),
  status: text('status').notNull().default('nueva'), // 'nueva' | 'pendiente' | 'contactado' | 'presupuesto_enviado' | 'confirmado' | 'finalizado' | 'cancelado'
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 8. Event Reservations (Confirmed Bookings)
export const eventReservations = sqliteTable('event_reservations', {
  id: text('id').primaryKey(),
  eventRequestId: text('event_request_id').notNull().references(() => eventRequests.id),
  eventDate: text('event_date').notNull(), // YYYY-MM-DD
  startTime: text('start_time').notNull(),
  endTime: text('end_time').notNull(),
  status: text('status').notNull().default('confirmed'), // 'confirmed' | 'completed' | 'cancelled'
  notes: text('notes'),
  confirmedAt: text('confirmed_at').notNull(),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 9. Business Settings
export const businessSettings = sqliteTable('business_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 10. Payment Methods
export const paymentMethods = sqliteTable('payment_methods', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(), // 'transfer' | 'cash' | 'mercadopago'
  name: text('name').notNull(),
  description: text('description'),
  isActive: integer('is_active').notNull().default(1),
  instructions: text('instructions'),
  configJson: text('config_json'),
  createdAt: text('created_at').notNull(),
});

// 11. Delivery Settings
export const deliverySettings = sqliteTable('delivery_settings', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  type: text('type').notNull(), // 'delivery' | 'pickup'
  price: real('price').notNull().default(0),
  minOrderAmount: real('min_order_amount').notNull().default(0),
  isActive: integer('is_active').notNull().default(1),
  description: text('description'),
  createdAt: text('created_at').notNull(),
});

// 12. Notifications
export const notifications = sqliteTable('notifications', {
  id: text('id').primaryKey(),
  type: text('type').notNull(), // 'order_new' | 'event_request_new' | 'order_cancelled' | 'reservation_confirmed' | 'system'
  title: text('title').notNull(),
  message: text('message').notNull(),
  link: text('link'),
  isRead: integer('is_read').notNull().default(0),
  metadata: text('metadata'),
  createdAt: text('created_at').notNull(),
});

// 13. Audit Logs
export const auditLogs = sqliteTable('audit_logs', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id'),
  details: text('details'),
  ipAddress: text('ip_address'),
  createdAt: text('created_at').notNull(),
});
