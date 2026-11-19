import bcrypt from 'bcryptjs';
import { db } from './index.js';
import * as schema from './schema.js';
import { migrate } from './migrate.js';
import dotenv from 'dotenv';

dotenv.config();

export async function seed() {
  await migrate();
  console.log('🌱 Iniciando sembrado de datos (Seed)...');

  const now = new Date().toISOString();

  // 1. Admin User
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@tragoscorralito.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const existingAdmin = await db.query.users?.findFirst?.() || null;
  // Use raw check or insert if not exists
  const existingUsers = await db.select().from(schema.users);
  if (existingUsers.length === 0) {
    await db.insert(schema.users).values({
      id: 'usr-admin-1',
      email: adminEmail,
      passwordHash: passwordHash,
      name: 'Administrador Corralito',
      role: 'admin',
      createdAt: now,
      updatedAt: now,
    });
    console.log(`👤 Usuario administrador creado: ${adminEmail} / ${adminPassword}`);
  }

  // 2. Categories
  const categoriesData = [
    {
      id: 'cat-fernet',
      name: 'Fernet',
      slug: 'fernet',
      description: 'El clásico indiscutido de las noches cordobesas con la medida perfecta.',
      imageUrl: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80',
      sortOrder: 1,
      isActive: 1,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cat-gin',
      name: 'Gin & Tonic',
      slug: 'gin-tonic',
      description: 'Gins seleccionados, botánicos frescos y aguas tónicas premium.',
      imageUrl: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
      sortOrder: 2,
      isActive: 1,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cat-vodka',
      name: 'Vodka',
      slug: 'vodka',
      description: 'Combinaciones vibrantes con energizantes, frutos y cítricos.',
      imageUrl: 'https://images.unsplash.com/photo-1560512823-829485b8bf24?auto=format&fit=crop&w=800&q=80',
      sortOrder: 3,
      isActive: 1,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cat-mojitos',
      name: 'Mojitos',
      slug: 'mojitos',
      description: 'Refrescantes, aromáticos con menta fresca y frutas naturales.',
      imageUrl: 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=800&q=80',
      sortOrder: 4,
      isActive: 1,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cat-clasicos',
      name: 'Clásicos',
      slug: 'clasicos',
      description: 'La coctelería internacional más celebrada de todos los tiempos.',
      imageUrl: 'https://images.unsplash.com/photo-1574056067201-ac0a89d7b47e?auto=format&fit=crop&w=800&q=80',
      sortOrder: 5,
      isActive: 1,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cat-especiales',
      name: 'Especiales de Autor',
      slug: 'especiales',
      description: 'Creaciones exclusivas de nuestros bartenders con sabores únicos.',
      imageUrl: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=800&q=80',
      sortOrder: 6,
      isActive: 1,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cat-sin-alcohol',
      name: 'Sin Alcohol',
      slug: 'sin-alcohol',
      description: 'Mocktails elaborados, frutales y sofisticados 0% graduación.',
      imageUrl: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&w=800&q=80',
      sortOrder: 7,
      isActive: 1,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const existingCats = await db.select().from(schema.categories);
  if (existingCats.length === 0) {
    for (const cat of categoriesData) {
      await db.insert(schema.categories).values(cat);
    }
    console.log(`🍹 ${categoriesData.length} categorías creadas.`);
  }

  // 3. Products
  const productsData = [
    {
      id: 'prod-fernet-branca',
      name: 'Fernet Branca Clásico 1L',
      slug: 'fernet-branca-clasico-1l',
      description: 'La mítica proporción 70/30 con abundante hielo cristalino y Coca-Cola original.',
      imageUrl: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80',
      price: 6500,
      categoryId: 'cat-fernet',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Más vendido', 'Recomendado']),
      ingredients: 'Fernet Branca, Coca-Cola, hielo cubo macizo',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-gin-frutos-rojos',
      name: 'Gin Tonic de Frutos Rojos',
      slug: 'gin-tonic-frutos-rojos',
      description: 'Gin artesanal perfumado con bayas de enebro, frutillas, arándanos macerados y tónica.',
      imageUrl: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
      price: 6200,
      categoryId: 'cat-gin',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Más vendido', 'Nuevo']),
      ingredients: 'Gin macerado, tónica premium, frutos rojos, rama de romero',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-gin-clasico',
      name: 'Gin Tonic London Dry',
      slug: 'gin-tonic-london-dry',
      description: 'Copa balón con doble shot de Gin London Dry, rodaja fina de lima y agua tónica helada.',
      imageUrl: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=800&q=80',
      price: 5800,
      categoryId: 'cat-gin',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Recomendado']),
      ingredients: 'Gin London Dry, agua tónica, lima, pimienta rosa',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-vodka-speed',
      name: 'Vodka Tropical con Energizante',
      slug: 'vodka-tropical-energizante',
      description: 'Vodka premium 5 destilaciones con Speed Unlimited y toque de jugo de manzana verde.',
      imageUrl: 'https://images.unsplash.com/photo-1560512823-829485b8bf24?auto=format&fit=crop&w=800&q=80',
      price: 5900,
      categoryId: 'cat-vodka',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Más vendido']),
      ingredients: 'Vodka triple filtrado, energizante Speed, rodaja de limón',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-mojito-cubano',
      name: 'Mojito Cubano Tradicional',
      slug: 'mojito-cubano-tradicional',
      description: 'Menta fresca macerada suavemente con lima fresca, azúcar morena y Ron Añejo Blanco.',
      imageUrl: 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=800&q=80',
      price: 5600,
      categoryId: 'cat-mojitos',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Recomendado']),
      ingredients: 'Ron blanco, menta fresca, lima, azúcar, soda, hielo frappé',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-mojito-maracuya',
      name: 'Mojito Pasión & Maracuyá',
      slug: 'mojito-pasion-maracuya',
      description: 'Explosión tropical de pulpa natural de maracuyá con hojas de hierbabuena y ron blanco.',
      imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
      price: 6100,
      categoryId: 'cat-mojitos',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Nuevo']),
      ingredients: 'Ron blanco, pulpa de maracuyá, menta fresca, lima, soda',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-negroni',
      name: 'Negroni Italiano Clásico',
      slug: 'negroni-italiano-clasico',
      description: 'Equilibrio perfecto en partes iguales: Gin seco, Bitter Campari y Vermouth Rosso.',
      imageUrl: 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=800&q=80',
      price: 6400,
      categoryId: 'cat-clasicos',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Recomendado']),
      ingredients: 'Gin, Campari, Vermouth Rosso Cinzano, twist de naranja',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-aperol-spritz',
      name: 'Aperol Spritz',
      slug: 'aperol-spritz',
      description: 'El aperitivo italiano por excelencia: Aperol, espumante Prosecco y golpe de soda.',
      imageUrl: 'https://images.unsplash.com/photo-1560512823-829485b8bf24?auto=format&fit=crop&w=800&q=80',
      price: 6000,
      categoryId: 'cat-clasicos',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Más vendido']),
      ingredients: 'Aperol, vino espumante, soda, media rodaja de naranja',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-corralito-signature',
      name: 'Corralito Purple Night (Signature)',
      slug: 'corralito-purple-night',
      description: 'Nuestra obra de autor: Ron especiado, licor de violetas, cassis silvestre y cítricos.',
      imageUrl: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=800&q=80',
      price: 6900,
      categoryId: 'cat-especiales',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Recomendado', 'Nuevo', 'Más vendido']),
      ingredients: 'Ron especiado, licor de violetas, jugo de lima, jarabe simple, tónica',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-mocktail-san-francisco',
      name: 'Mocktail Frutal Sunset (0% Alcohol)',
      slug: 'mocktail-frutal-sunset',
      description: 'Deliciosa combinación de jugos exprimidos de naranja, durazno, limón y granadina artesanal.',
      imageUrl: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&w=800&q=80',
      price: 4500,
      categoryId: 'cat-sin-alcohol',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Recomendado']),
      ingredients: 'Jugo de naranja, durazno, lima, jarabe de granadina, cereza',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const existingProds = await db.select().from(schema.products);
  if (existingProds.length === 0) {
    for (const p of productsData) {
      await db.insert(schema.products).values(p);
    }
    console.log(`🍸 ${productsData.length} productos sembrados.`);
  }

  // 4. Business Settings
  const settingsData: Record<string, string> = {
    business_name: 'TRAGOS CORRALITO',
    business_slogan: 'Experiencia nocturna, coctelería premium & barras móviles para tus eventos.',
    business_phone: '+54 9 351 234-5678',
    business_whatsapp: '5493512345678',
    business_email: 'contacto@tragoscorralito.com',
    business_address: 'Av. Rafael Núñez 4200, Cerro de las Rosas, Córdoba, Argentina',
    business_instagram: '@tragoscorralito',
    currency: 'ARS',
    timezone: 'America/Argentina/Cordoba',
    min_order_amount: '4000',
    default_delivery_cost: '1500',
    opening_hours: 'Jueves a Domingos de 19:00 a 03:00 hs',
    bank_cbu: '0000003100045678912345',
    bank_alias: 'CORRALITO.TRAGOS.MP',
    bank_name: 'Banco Galicia / Mercado Pago',
    bank_holder: 'Tragos Corralito SRL',
  };

  const existingSettings = await db.select().from(schema.businessSettings);
  if (existingSettings.length === 0) {
    for (const [key, value] of Object.entries(settingsData)) {
      await db.insert(schema.businessSettings).values({
        key,
        value,
        updatedAt: now,
      });
    }
    console.log('⚙️ Configuraciones de negocio inicializadas.');
  }

  // 5. Payment Methods
  const paymentMethodsData = [
    {
      id: 'pay-transfer',
      code: 'transfer',
      name: 'Transferencia Bancaria / CBU / Alias',
      description: 'Aboná mediante transferencia y envianos el comprobante para despachar tu pedido.',
      isActive: 1,
      instructions: 'Transferí a Alias: CORRALITO.TRAGOS.MP | CBU: 0000003100045678912345. Una vez realizada la transferencia, enviá el comprobante indicando tu número de pedido.',
      configJson: JSON.stringify({ cbu: '0000003100045678912345', alias: 'CORRALITO.TRAGOS.MP' }),
      createdAt: now,
    },
    {
      id: 'pay-cash',
      code: 'cash',
      name: 'Efectivo contra entrega',
      description: 'Pagá en efectivo al recibir tu pedido en domicilio o al retirar por el local.',
      isActive: 1,
      instructions: 'Tené preparado el importe exacto o avisanos si necesitás cambio al confirmar tu compra.',
      configJson: null,
      createdAt: now,
    },
    {
      id: 'pay-mercadopago',
      code: 'mercadopago',
      name: 'Mercado Pago (Tarjetas de Débito, Crédito y Dinero en Cuenta)',
      description: 'Pagá de forma segura con la pasarela oficial de Mercado Pago.',
      isActive: 1,
      instructions: 'Serás redirigido a la pasarela segura de Mercado Pago.',
      configJson: JSON.stringify({ webhook_configured: true }),
      createdAt: now,
    },
  ];

  const existingPay = await db.select().from(schema.paymentMethods);
  if (existingPay.length === 0) {
    for (const pm of paymentMethodsData) {
      await db.insert(schema.paymentMethods).values(pm);
    }
    console.log('💳 Métodos de pago creados.');
  }

  // 6. Delivery Settings
  const deliveryData = [
    {
      id: 'del-delivery',
      name: 'Envío a Domicilio Express',
      type: 'delivery',
      price: 1500,
      minOrderAmount: 4000,
      isActive: 1,
      description: 'Envío con flota propia en bolsa térmica con hielera y vasos descartables.',
      createdAt: now,
    },
    {
      id: 'del-pickup',
      name: 'Retiro en Barra / Punto Corralito',
      type: 'pickup',
      price: 0,
      minOrderAmount: 0,
      isActive: 1,
      description: 'Retirá tu pedido listo en 20 minutos por nuestra barra central.',
      createdAt: now,
    },
  ];

  const existingDel = await db.select().from(schema.deliverySettings);
  if (existingDel.length === 0) {
    for (const ds of deliveryData) {
      await db.insert(schema.deliverySettings).values(ds);
    }
    console.log('🛵 Modalidades de entrega configuradas.');
  }

  // 7. Seed Initial Sample Orders and Event Requests for Dashboard Metrics
  const sampleCustomer = {
    id: 'cust-demo-1',
    name: 'Lautaro Gómez',
    phone: '+54 9 351 555-1234',
    email: 'lautaro.gomez@gmail.com',
    address: 'Av. Hipólito Yrigoyen 350, Córdoba',
    totalOrders: 2,
    totalSpent: 25100,
    lastOrderAt: now,
    createdAt: now,
    updatedAt: now,
  };
  const existingCust = await db.select().from(schema.customers);
  if (existingCust.length === 0) {
    await db.insert(schema.customers).values(sampleCustomer);

    // Initial order
    const sampleOrder = {
      id: 'ord-demo-1',
      orderNumber: 'TC-2026-1001',
      customerId: 'cust-demo-1',
      customerName: 'Lautaro Gómez',
      customerPhone: '+54 9 351 555-1234',
      customerEmail: 'lautaro.gomez@gmail.com',
      deliveryType: 'delivery',
      deliveryAddress: 'Av. Hipólito Yrigoyen 350, Córdoba',
      deliveryCost: 1500,
      notes: 'Timbre 4B, hielo extra por favor.',
      subtotal: 23600,
      total: 25100,
      paymentMethod: 'transfer',
      paymentStatus: 'paid',
      status: 'confirmed',
      paymentReference: 'TRANSF-98231',
      createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
      updatedAt: now,
    };
    await db.insert(schema.orders).values(sampleOrder);

    await db.insert(schema.orderItems).values([
      {
        id: 'item-demo-1',
        orderId: 'ord-demo-1',
        productId: 'prod-fernet-branca',
        productName: 'Fernet Branca Clásico 1L',
        unitPrice: 6500,
        quantity: 2,
        subtotal: 13000,
      },
      {
        id: 'item-demo-2',
        orderId: 'ord-demo-1',
        productId: 'prod-gin-frutos-rojos',
        productName: 'Gin Tonic de Frutos Rojos',
        unitPrice: 6200,
        quantity: 1,
        subtotal: 6200,
      },
      {
        id: 'item-demo-3',
        orderId: 'ord-demo-1',
        productId: 'prod-corralito-signature',
        productName: 'Corralito Purple Night (Signature)',
        unitPrice: 4400,
        quantity: 1,
        subtotal: 4400,
      },
    ]);

    // Initial event request
    const sampleEventDate = new Date(Date.now() + 86400 * 1000 * 7).toISOString().split('T')[0];
    const sampleEventRequest = {
      id: 'req-demo-1',
      requestCode: 'EVT-CORRALITO-01',
      name: 'Camila Valenzuela',
      phone: '+54 9 351 688-9900',
      email: 'camila.valenzuela@empresa.com',
      eventType: 'Casamiento',
      eventDate: sampleEventDate,
      startTime: '21:00',
      endTime: '04:00',
      location: 'Salón Las Rosas, Villa Allende',
      guestsCount: 120,
      serviceType: 'Barra Libre Premium con Bartenders y Cristalería',
      notes: 'Solicitamos cotización para barra de autor con tragos personalizados.',
      status: 'confirmado',
      createdAt: now,
      updatedAt: now,
    };
    await db.insert(schema.eventRequests).values(sampleEventRequest);

    // Initial event reservation for the confirmed event
    await db.insert(schema.eventReservations).values({
      id: 'res-demo-1',
      eventRequestId: 'req-demo-1',
      eventDate: sampleEventDate,
      startTime: '21:00',
      endTime: '04:00',
      status: 'confirmed',
      notes: 'Reserva confirmada. 2 bartenders asignados.',
      confirmedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    // Initial notification
    await db.insert(schema.notifications).values({
      id: 'notif-demo-1',
      type: 'event_request_new',
      title: 'Nueva solicitud de barra para evento',
      message: 'Camila Valenzuela solicitó barra para Casamiento (120 personas)',
      link: '/admin/eventos',
      isRead: 0,
      metadata: JSON.stringify({ requestCode: 'EVT-CORRALITO-01' }),
      createdAt: now,
    });

    console.log('📊 Pedido de prueba y evento de prueba cargados para métricas iniciales.');
  }

  console.log('✅ Base de datos sembrada e inicializada con éxito.');
}

if (process.argv[1]?.includes('seed')) {
  seed().catch((err) => {
    console.error('❌ Error en seed:', err);
    process.exit(1);
  });
}
