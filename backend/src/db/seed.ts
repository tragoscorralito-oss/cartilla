import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { db, client } from './index.js';
import * as schema from './schema.js';
import { migrate } from './migrate.js';
import dotenv from 'dotenv';

dotenv.config();

export async function seed(reset = false) {
  await migrate();
  console.log('🌱 Iniciando sembrado y actualización de datos (Seed)...');

  const now = new Date().toISOString();

  // Check if new catalog is already in place
  let hasNewCatalog = false;
  try {
    const disenoCat = await db.select().from(schema.categories).where(eq(schema.categories.id, 'cat-diseno'));
    hasNewCatalog = disenoCat.length > 0;
  } catch (e) {
    hasNewCatalog = false;
  }

  // Always clean transactional tables to guarantee all business metrics start at 0
  console.log('🧹 Limpiando registros operativos (pedidos, eventos, clientes, notificaciones) para métricas en 0...');
  await client.execute('DELETE FROM order_items;');
  await client.execute('DELETE FROM orders;');
  await client.execute('DELETE FROM customers;');
  await client.execute('DELETE FROM event_reservations;');
  await client.execute('DELETE FROM event_requests;');
  await client.execute('DELETE FROM notifications;');
  await client.execute('DELETE FROM audit_logs;');

  // If reset is requested, or running seed directly, or catalog is outdated, clean and initialize catalog & settings
  if (reset || process.argv.includes('--reset') || process.argv[1]?.includes('seed') || !hasNewCatalog) {
    console.log('🧹 Limpiando productos y categorías anteriores para inicializar desde cero...');
    await client.execute('DELETE FROM products;');
    await client.execute('DELETE FROM categories;');
    await client.execute('DELETE FROM delivery_settings;');
    await client.execute('DELETE FROM payment_methods;');
    await client.execute('DELETE FROM business_settings;');
  }

  // 1. Admin User
  const adminEmail = process.env.ADMIN_EMAIL || 'tragoscorralito@gmail.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Rockyuma25.';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  // Clear previous admin users to guarantee login with the new credentials
  await client.execute('DELETE FROM users;');
  await db.insert(schema.users).values({
    id: 'usr-admin-1',
    email: adminEmail,
    passwordHash: passwordHash,
    name: 'Tragos Corralito Admin',
    role: 'admin',
    createdAt: now,
    updatedAt: now,
  });
  console.log(`👤 Usuario administrador configurado: ${adminEmail} / ${adminPassword}`);

  // 2. Categories: "Tragos de Diseño" and "Clásicos"
  const categoriesData = [
    {
      id: 'cat-diseno',
      name: 'Tragos de Diseño',
      slug: 'tragos-de-diseno',
      description: 'Nuestras creaciones exclusivas de autor con combinaciones, colores y texturas únicas.',
      imageUrl: '/uploads/after pink.jpeg',
      sortOrder: 1,
      isActive: 1,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'cat-clasicos',
      name: 'Clásicos',
      slug: 'clasicos',
      description: 'Los tragos clásicos más pedidos con la medida y frescura exacta.',
      imageUrl: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80',
      sortOrder: 2,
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
    console.log(`🍹 ${categoriesData.length} categorías creadas (Tragos de Diseño & Clásicos).`);
  }

  // 3. Products
  const productsData = [
    // --- TRAGOS DE DISEÑO (14 tragos con sus imágenes cargadas) ---
    {
      id: 'prod-after-pink',
      name: 'After Pink',
      slug: 'after-pink',
      description: 'Cóctel de autor vibrante y sedoso con base de gin frutal macerado, notas dulces y toque cítrico refrescante.',
      imageUrl: '/uploads/after pink.jpeg',
      price: 6500,
      categoryId: 'cat-diseno',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Más vendido', 'Recomendado']),
      ingredients: 'Gin frutal, jarabe de frutos rojos, jugo de lima fresca, tónica premium y hielo macizo.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-aperol-frozen',
      name: 'Aperol Frozen',
      slug: 'aperol-frozen',
      description: 'Versión frozen refrescante del clásico italiano con Aperol, espumante Prosecco y textura batida bien helada.',
      imageUrl: '/uploads/aperol frozen.jpeg',
      price: 6500,
      categoryId: 'cat-diseno',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Recomendado', 'Nuevo']),
      ingredients: 'Aperol, vino espumante, jugo de naranja, hielo frappé batido.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-arcoiris',
      name: 'Arcoíris',
      slug: 'arcoiris',
      description: 'Impactante degradé visual en capas con licores frutales, cítricos y dulzura equilibrada.',
      imageUrl: '/uploads/arcoiris.jpeg',
      price: 6800,
      categoryId: 'cat-diseno',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Recomendado', 'Nuevo']),
      ingredients: 'Granadina artesanal, jugo de naranja exprimido, blue curaçao, vodka destilado.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-daiquiri-frutilla',
      name: 'Daiquiri Frutilla',
      slug: 'daiquiri-frutilla',
      description: 'Preparación frozen cremosa con frutillas naturales seleccionadas, ron blanco añejo y toque justo de lima.',
      imageUrl: '/uploads/daiquiri frutilla.jpeg',
      price: 6200,
      categoryId: 'cat-diseno',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Más vendido']),
      ingredients: 'Ron blanco, frutillas maceradas, jarabe simple, jugo de lima, hielo batido.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-don-pedro',
      name: 'Don Pedro',
      slug: 'don-pedro',
      description: 'Postre y cóctel de culto: Helado de crema americana, whisky escocés, licor de café y nueces picadas.',
      imageUrl: '/uploads/don pedro.jpeg',
      price: 7000,
      categoryId: 'cat-diseno',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Recomendado']),
      ingredients: 'Whisky, helado de crema americana, toque de licor de cacao, nueces crocantes.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-dulce-castigo',
      name: 'Dulce Castigo',
      slug: 'dulce-castigo',
      description: 'Combinación golosa y envolvente con licores cremosos, chocolate y destilado suave.',
      imageUrl: '/uploads/dulce castigo.jpeg',
      price: 6600,
      categoryId: 'cat-diseno',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Nuevo']),
      ingredients: 'Licor Baileys / crema irlandesa, licor de dulce de leche, vodka, canela.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-durazno',
      name: 'Durazno',
      slug: 'durazno',
      description: 'Explosión aromática y refrescante de pulpa natural de durazno, vino blanco espumante y destilado blanco.',
      imageUrl: '/uploads/durazo.jpeg',
      price: 6200,
      categoryId: 'cat-diseno',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Recomendado']),
      ingredients: 'Pulpa de durazno, vodka, espumante, jarabe simple y menta.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-gin-paff',
      name: 'Gin Paff',
      slug: 'gin-paff',
      description: 'Una creación lúdica y nostálgica inspirada en golosinas: Gin infusionado con gomitas y frutos silvestres.',
      imageUrl: '/uploads/gin paff.jpeg',
      price: 6600,
      categoryId: 'cat-diseno',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Más vendido', 'Nuevo']),
      ingredients: 'Gin artesanal macerado con caramelos paff, agua tónica helada, bayas.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-laguna-azul',
      name: 'Laguna Azul',
      slug: 'laguna-azul',
      description: 'El clásico Blue Lagoon con un twist moderno: Vodka, licor Blue Curaçao y refresco de lima limón.',
      imageUrl: '/uploads/laguna azul.jpeg',
      price: 6300,
      categoryId: 'cat-diseno',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Recomendado']),
      ingredients: 'Vodka triple destilado, Blue Curaçao, Sprite / soda limón, rodaja de lima.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-pitufo',
      name: 'Pitufo',
      slug: 'pitufo',
      description: 'Famoso trago azul eléctrico, dulce y energizante, ideal para arrancar la noche con amigos.',
      imageUrl: '/uploads/pitufo.jpeg',
      price: 6300,
      categoryId: 'cat-diseno',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Más vendido']),
      ingredients: 'Piña colada, Blue Curaçao, vodka, hielo frappé.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-pina-colada',
      name: 'Piña Colada',
      slug: 'pina-colada',
      description: 'El rey tropical: Crema de coco, jugo natural de ananá y abundante Ron Blanco caribeño.',
      imageUrl: '/uploads/piña colada.jpeg',
      price: 6500,
      categoryId: 'cat-diseno',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Recomendado']),
      ingredients: 'Ron blanco, leche de coco, jugo de ananá, cereza marrasquino.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-sandia-fresh',
      name: 'Sandía Fresh',
      slug: 'sandia-fresh',
      description: 'Súper veraniego y refrescante con jugo fresco de sandía macerada, hojas de albahaca y destilado blanco.',
      imageUrl: '/uploads/sandia fresh.jpeg',
      price: 6400,
      categoryId: 'cat-diseno',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Nuevo']),
      ingredients: 'Sandía fresca macerada, jugo de lima, jarabe simple, vodka, hojas de albahaca.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-sex-on-the-beach',
      name: 'Sex on the Beach',
      slug: 'sex-on-the-beach',
      description: 'La combinación perfecta de vodka, licor de durazno (Peach Schnapps), jugo de naranja y jugo de arándanos.',
      imageUrl: '/uploads/sex on the beach.jpeg',
      price: 6500,
      categoryId: 'cat-diseno',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Más vendido', 'Recomendado']),
      ingredients: 'Vodka, licor de durazno, jugo de naranja recién exprimido, jugo de arándanos (cranberry).',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-uva-galactico',
      name: 'Uva Galáctico',
      slug: 'uva-galactico',
      description: 'Intensidad morada, aroma a uvas maceradas, gin y soda cítrica con destellos brillantes.',
      imageUrl: '/uploads/uva galactico.jpeg',
      price: 6700,
      categoryId: 'cat-diseno',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Recomendado', 'Nuevo']),
      ingredients: 'Gin, licor de uva silvestre, pulpa de uva, jugo de limón, soda.',
      createdAt: now,
      updatedAt: now,
    },

    // --- CLÁSICOS (Los 5 solicitados) ---
    {
      id: 'prod-gin-tonic',
      name: 'Gin Tonic',
      slug: 'gin-tonic',
      description: 'Copa balón con doble shot de Gin London Dry, agua tónica premium helada y rodaja fina de lima con bayas.',
      imageUrl: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
      price: 5800,
      categoryId: 'cat-clasicos',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Más vendido', 'Recomendado']),
      ingredients: 'Gin London Dry, agua tónica, lima fresca, bayas de enebro.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-campari',
      name: 'Campari',
      slug: 'campari',
      description: 'El aperitivo clásico italiano con Bitter Campari, jugo de naranja natural recién exprimido y rodaja de naranja.',
      imageUrl: 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=800&q=80',
      price: 5800,
      categoryId: 'cat-clasicos',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Recomendado']),
      ingredients: 'Campari Bitter, jugo de naranja, hielo macizo, media rodaja de naranja.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-fernet-con-coca',
      name: 'Fernet con Coca',
      slug: 'fernet-con-coca',
      description: 'El indiscutido cordobés: Fernet Branca original en medida 70/30 con abundante hielo macizo y Coca-Cola.',
      imageUrl: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80',
      price: 6500,
      categoryId: 'cat-clasicos',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Más vendido', 'Recomendado']),
      ingredients: 'Fernet Branca, Coca-Cola original, hielo cubo macizo.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-gancia-con-sprite',
      name: 'Gancia con Sprite',
      slug: 'gancia-con-sprite',
      description: 'Gancia americano batido con Sprite helada, abundante hielo picado y rodajas de limón exprimido.',
      imageUrl: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
      price: 5500,
      categoryId: 'cat-clasicos',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Recomendado']),
      ingredients: 'Gancia Americano, Sprite, jugo y rodajas de limón, hielo.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-vodka-con-speed',
      name: 'Vodka con Speed',
      slug: 'vodka-con-speed',
      description: 'Vodka premium 5 destilaciones con energizante Speed Unlimited bien helado y toque cítrico.',
      imageUrl: 'https://images.unsplash.com/photo-1560512823-829485b8bf24?auto=format&fit=crop&w=800&q=80',
      price: 5900,
      categoryId: 'cat-clasicos',
      isAvailable: 1,
      isActive: 1,
      tags: JSON.stringify(['Más vendido']),
      ingredients: 'Vodka triple filtrado, energizante Speed Unlimited, rodaja de limón.',
      createdAt: now,
      updatedAt: now,
    },
  ];

  const existingProds = await db.select().from(schema.products);
  if (existingProds.length === 0) {
    for (const p of productsData) {
      await db.insert(schema.products).values(p);
    }
    console.log(`🍸 ${productsData.length} productos sembrados (14 Tragos de Diseño + 5 Clásicos).`);
  }

  // 4. Business Settings (Updated with Corralito data)
  const settingsData: Record<string, string> = {
    business_name: 'TRAGOS CORRALITO',
    business_slogan: 'Coctelería de autor, clásicos y barras móviles para tus eventos.',
    business_phone: '+54 9 3571 69-1305',
    business_whatsapp: '3571691305',
    business_email: 'contacto@tragoscorralito.com',
    business_address: 'Avenida Libertad 862, Corralito',
    business_instagram: '@Tragos.corralito',
    currency: 'ARS',
    timezone: 'America/Argentina/Cordoba',
    min_order_amount: '4000',
    default_delivery_cost: '1500',
    opening_hours: 'Jueves a Domingos de 19:00 a 03:00 hs',
    bank_cbu: '0000003100045678912345',
    bank_alias: 'TRAGOS.CORRALITO.MP',
    bank_name: 'Banco Galicia / Mercado Pago',
    bank_holder: 'Tragos Corralito',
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
    console.log('⚙️ Configuraciones de negocio inicializadas con datos de Corralito.');
  }

  // 5. Payment Methods
  const paymentMethodsData = [
    {
      id: 'pay-transfer',
      code: 'transfer',
      name: 'Transferencia Bancaria / CBU / Alias',
      description: 'Aboná por transferencia y envianos el comprobante para despachar tu pedido.',
      isActive: 1,
      instructions: 'Transferí al Alias: TRAGOS.CORRALITO.MP | CBU: 0000003100045678912345. Una vez transferido, enviá el comprobante al WhatsApp 3571691305 con tu número de pedido.',
      configJson: JSON.stringify({ cbu: '0000003100045678912345', alias: 'TRAGOS.CORRALITO.MP' }),
      createdAt: now,
    },
    {
      id: 'pay-cash',
      code: 'cash',
      name: 'Efectivo contra entrega / en local',
      description: 'Aboná en efectivo al recibir tu pedido en domicilio o al retirar por Avenida Libertad 862.',
      isActive: 1,
      instructions: 'Tené preparado el importe exacto o avisanos si requerís cambio.',
      configJson: null,
      createdAt: now,
    },
    {
      id: 'pay-mercadopago',
      code: 'mercadopago',
      name: 'Mercado Pago (Tarjetas de Débito, Crédito y Saldo)',
      description: 'Pagá de forma segura con la pasarela oficial de Mercado Pago.',
      isActive: 1,
      instructions: 'Serás redirigido a la pasarela segura de Mercado Pago.',
      configJson: JSON.stringify({ gateway: 'mercadopago', ready: true }),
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

  // 6. Delivery Settings (Updated: Envio a domicilio, Retiro en local, Alquiler para eventos)
  const deliveryData = [
    {
      id: 'del-delivery',
      name: 'Envío a Domicilio',
      type: 'delivery',
      price: 1500,
      minOrderAmount: 4000,
      isActive: 1,
      description: 'Envío a domicilio en Corralito con bolsa térmica, hielera y vasos descartables incluidos.',
      createdAt: now,
    },
    {
      id: 'del-pickup',
      name: 'Retiro en Local',
      type: 'pickup',
      price: 0,
      minOrderAmount: 0,
      isActive: 1,
      description: 'Retirá tu pedido listo en nuestro punto de Avenida Libertad 862, Corralito.',
      createdAt: now,
    },
    {
      id: 'del-events',
      name: 'Alquiler de Barra para Eventos',
      type: 'event',
      price: 0,
      minOrderAmount: 0,
      isActive: 1,
      description: 'Servicio integral de barra móvil con bartenders, cristalería y cócteles para fiestas y acontecimientos.',
      createdAt: now,
    },
  ];

  const existingDel = await db.select().from(schema.deliverySettings);
  if (existingDel.length === 0) {
    for (const ds of deliveryData) {
      await db.insert(schema.deliverySettings).values(ds);
    }
    console.log('🛵 Modalidades de entrega configuradas (Envío, Retiro en local y Alquiler para eventos).');
  }

  console.log('✅ Base de datos sembrada e inicializada con éxito.');
}

if (process.argv[1]?.includes('seed')) {
  seed(true).catch((err) => {
    console.error('❌ Error en seed:', err);
    process.exit(1);
  });
}
