import { client } from './index.js';

export async function migrate() {
  console.log('🔄 Ejecutando migraciones de base de datos...');

  const ddlStatements = [
    // 1. Users
    `CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );`,

    // 2. Categories
    `CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT,
      image_url TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );`,

    // 3. Products
    `CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      price REAL NOT NULL,
      category_id TEXT NOT NULL REFERENCES categories(id),
      is_available INTEGER NOT NULL DEFAULT 1,
      is_active INTEGER NOT NULL DEFAULT 1,
      tags TEXT,
      ingredients TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );`,

    // 4. Customers
    `CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      address TEXT,
      total_orders INTEGER NOT NULL DEFAULT 0,
      total_spent REAL NOT NULL DEFAULT 0,
      last_order_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );`,

    // 5. Orders
    `CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      customer_id TEXT REFERENCES customers(id),
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT,
      delivery_type TEXT NOT NULL,
      delivery_address TEXT,
      delivery_street TEXT,
      delivery_number TEXT,
      delivery_instructions TEXT,
      latitude REAL,
      longitude REAL,
      map_url TEXT,
      delivery_cost REAL NOT NULL DEFAULT 0,
      notes TEXT,
      subtotal REAL NOT NULL,
      total REAL NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'pending',
      status TEXT NOT NULL DEFAULT 'pending',
      payment_reference TEXT,
      mp_preference_id TEXT,
      mp_payment_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );`,

    // 6. Order Items
    `CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id),
      product_id TEXT NOT NULL REFERENCES products(id),
      product_name TEXT NOT NULL,
      unit_price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      subtotal REAL NOT NULL
    );`,

    // 7. Event Requests
    `CREATE TABLE IF NOT EXISTS event_requests (
      id TEXT PRIMARY KEY,
      request_code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      event_type TEXT NOT NULL,
      event_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      location TEXT NOT NULL,
      guests_count INTEGER NOT NULL,
      service_type TEXT NOT NULL,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'nueva',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );`,

    // 8. Event Reservations
    `CREATE TABLE IF NOT EXISTS event_reservations (
      id TEXT PRIMARY KEY,
      event_request_id TEXT NOT NULL REFERENCES event_requests(id),
      event_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed',
      notes TEXT,
      confirmed_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );`,

    // 9. Business Settings
    `CREATE TABLE IF NOT EXISTS business_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );`,

    // 10. Payment Methods
    `CREATE TABLE IF NOT EXISTS payment_methods (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT,
      is_active INTEGER NOT NULL DEFAULT 1,
      instructions TEXT,
      config_json TEXT,
      created_at TEXT NOT NULL
    );`,

    // 11. Delivery Settings
    `CREATE TABLE IF NOT EXISTS delivery_settings (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      price REAL NOT NULL DEFAULT 0,
      min_order_amount REAL NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      description TEXT,
      created_at TEXT NOT NULL
    );`,

    // 12. Notifications
    `CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      link TEXT,
      is_read INTEGER NOT NULL DEFAULT 0,
      metadata TEXT,
      created_at TEXT NOT NULL
    );`,

    // 13. Audit Logs
    `CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      details TEXT,
      ip_address TEXT,
      created_at TEXT NOT NULL
    );`
  ];

  for (const statement of ddlStatements) {
    await client.execute(statement);
  }

  // Safe migration for newly added columns in orders
  const alterColumns = [
    `ALTER TABLE orders ADD COLUMN delivery_street TEXT;`,
    `ALTER TABLE orders ADD COLUMN delivery_number TEXT;`,
    `ALTER TABLE orders ADD COLUMN delivery_instructions TEXT;`,
    `ALTER TABLE orders ADD COLUMN latitude REAL;`,
    `ALTER TABLE orders ADD COLUMN longitude REAL;`,
    `ALTER TABLE orders ADD COLUMN map_url TEXT;`,
    `ALTER TABLE orders ADD COLUMN mp_preference_id TEXT;`,
    `ALTER TABLE orders ADD COLUMN mp_payment_id TEXT;`
  ];

  for (const alterStmt of alterColumns) {
    try {
      await client.execute(alterStmt);
    } catch {
      // Column may already exist
    }
  }

  // Create useful indexes for query performance
  const indexStatements = [
    `CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);`,
    `CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active, is_available);`,
    `CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);`,
    `CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);`,
    `CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);`,
    `CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);`,
    `CREATE INDEX IF NOT EXISTS idx_event_req_date ON event_requests(event_date);`,
    `CREATE INDEX IF NOT EXISTS idx_event_res_date ON event_reservations(event_date);`,
    `CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);`
  ];

  for (const indexStmt of indexStatements) {
    await client.execute(indexStmt);
  }

  console.log('✅ Migraciones completadas exitosamente: 13 tablas e índices creados.');
}

// Run directly if called as a script
if (process.argv[1]?.includes('migrate')) {
  migrate().catch((err) => {
    console.error('❌ Error en migraciones:', err);
    process.exit(1);
  });
}
