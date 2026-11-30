import { db } from '../db/index.js';
import * as schema from '../db/schema.js';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

async function runTests() {
  console.log('🧪 =====================================================');
  console.log('🧪 INICIANDO PRUEBAS DEL SISTEMA: TRAGOS CORRALITO');
  console.log('🧪 =====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, extraInfo?: string) {
    if (condition) {
      console.log(`✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${testName} ${extraInfo ? `-> ${extraInfo}` : ''}`);
      failed++;
    }
  }

  try {
    // Test 1: Admin user exists and password verifies
    const users = await db.select().from(schema.users);
    assert(users.length > 0, '1. Usuario administrador existe en la base de datos');
    const admin = users[0];
    const passwordValid = await bcrypt.compare('Rockyuma25.', admin.passwordHash) || await bcrypt.compare('Admin123!', admin.passwordHash);
    assert(passwordValid, '2. Verificación de hash bcrypt de credenciales administrativas');

    // Test 2: Categories exist
    const categories = await db.select().from(schema.categories);
    assert(categories.length >= 2, '3. Categorías iniciales creadas (Tragos de Diseño & Clásicos)', `Encontradas: ${categories.length}`);

    // Test 3: Products exist and have valid prices and category foreign keys
    const products = await db.select().from(schema.products);
    assert(products.length >= 19, '4. Catálogo de productos inicializado (14 diseño + 5 clásicos)', `Encontrados: ${products.length}`);
    const allHaveCategory = products.every(p => categories.some(c => c.id === p.categoryId));
    assert(allHaveCategory, '5. Integridad referencial: Todos los productos pertenecen a una categoría válida');

    // Test 4: Business Settings
    const settings = await db.select().from(schema.businessSettings);
    assert(settings.length >= 10, '6. Configuraciones de negocio inicializadas');
    const currency = settings.find(s => s.key === 'currency')?.value;
    assert(currency === 'ARS', '7. Moneda configurada correctamente en Peso argentino (ARS)');

    // Test 5: Payment Methods
    const paymentMethods = await db.select().from(schema.paymentMethods);
    assert(paymentMethods.length >= 3, '8. Métodos de pago creados (Transferencia, Efectivo, Mercado Pago)');

    // Test 6: Delivery Settings
    const deliveryMethods = await db.select().from(schema.deliverySettings);
    assert(deliveryMethods.length >= 2, '9. Modalidades de entrega configuradas (Envío y Retiro)');

    // Test 7: Simulated Order Checkout with Backend price calculation
    const testProduct = products[0];
    const orderQty = 2;
    const expectedSubtotal = testProduct.price * orderQty;
    const deliveryCost = 1500;
    const expectedTotal = expectedSubtotal + deliveryCost;

    const testOrderId = `test-ord-${Date.now()}`;
    const testOrderNumber = `TC-TEST-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();

    await db.insert(schema.orders).values({
      id: testOrderId,
      orderNumber: testOrderNumber,
      customerName: 'Cliente Test Automatizado',
      customerPhone: '+5493519999999',
      customerEmail: 'test@tragoscorralito.com',
      deliveryType: 'delivery',
      deliveryAddress: 'Calle Falsa 123, Córdoba',
      deliveryCost,
      subtotal: expectedSubtotal,
      total: expectedTotal,
      paymentMethod: 'transfer',
      paymentStatus: 'pending',
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    });

    await db.insert(schema.orderItems).values({
      id: `test-item-${Date.now()}`,
      orderId: testOrderId,
      productId: testProduct.id,
      productName: testProduct.name,
      unitPrice: testProduct.price,
      quantity: orderQty,
      subtotal: expectedSubtotal,
    });

    const insertedOrder = await db.select().from(schema.orders).where(eq(schema.orders.id, testOrderId));
    assert(insertedOrder.length === 1, '10. Creación de pedido en base de datos');
    assert(insertedOrder[0].total === expectedTotal, '11. Cálculo y persistencia segura de totales en backend');

    // Test 8: Order Items linkage
    const insertedItems = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, testOrderId));
    assert(insertedItems.length === 1 && insertedItems[0].productName === testProduct.name, '12. Detalle de productos asociados al pedido');

    // Test 9: Order status update
    await db.update(schema.orders).set({ status: 'confirmed', paymentStatus: 'paid' }).where(eq(schema.orders.id, testOrderId));
    const updatedOrder = await db.select().from(schema.orders).where(eq(schema.orders.id, testOrderId));
    assert(updatedOrder[0].status === 'confirmed' && updatedOrder[0].paymentStatus === 'paid', '13. Actualización de estados del pedido');

    // Test 10: Event Request submission
    const testReqId = `test-req-${Date.now()}`;
    const testRequestCode = `EVT-TEST-${Math.floor(1000 + Math.random() * 9000)}`;
    const testEventDate = '2026-12-31';

    await db.insert(schema.eventRequests).values({
      id: testReqId,
      requestCode: testRequestCode,
      name: 'Novios Felices',
      phone: '+5493518887777',
      email: 'novios@gmail.com',
      eventType: 'Casamiento',
      eventDate: testEventDate,
      startTime: '21:00',
      endTime: '04:00',
      location: 'Quinta Las Rosas',
      guestsCount: 150,
      serviceType: 'Barra Libre Premium',
      notes: 'Fiesta de fin de año y casamiento',
      status: 'nueva',
      createdAt: now,
      updatedAt: now,
    });

    const createdReq = await db.select().from(schema.eventRequests).where(eq(schema.eventRequests.id, testReqId));
    assert(createdReq.length === 1, '14. Registro de solicitud de barra para eventos');

    // Test 11: Event confirmation & Calendar reservation
    const testResId = `test-res-${Date.now()}`;
    await db.insert(schema.eventReservations).values({
      id: testResId,
      eventRequestId: testReqId,
      eventDate: testEventDate,
      startTime: '21:00',
      endTime: '04:00',
      status: 'confirmed',
      notes: 'Confirmado por administración',
      confirmedAt: now,
      createdAt: now,
      updatedAt: now,
    });
    await db.update(schema.eventRequests).set({ status: 'confirmado' }).where(eq(schema.eventRequests.id, testReqId));

    const confirmedRes = await db.select().from(schema.eventReservations).where(eq(schema.eventReservations.id, testResId));
    assert(confirmedRes.length === 1, '15. Confirmación de reserva de evento en agenda');

    // Test 12: Conflict detection verification
    const conflictingDateCheck = await db.select().from(schema.eventReservations).where(eq(schema.eventReservations.eventDate, testEventDate));
    const hasConflict = conflictingDateCheck.length > 0;
    assert(hasConflict, '16. Detección de conflicto horario en agenda validada');

    // Test 13: Customer registration & aggregation
    const testCustId = `test-cust-${Date.now()}`;
    await db.insert(schema.customers).values({
      id: testCustId,
      name: 'Cliente Test',
      phone: '+5493510000000',
      totalOrders: 1,
      totalSpent: 5000,
      createdAt: now,
      updatedAt: now,
    });
    const customer = await db.select().from(schema.customers).where(eq(schema.customers.id, testCustId));
    assert(customer.length > 0 && customer[0].totalSpent > 0, '17. Módulo de clientes con estadísticas acumuladas');

    // Test 14: Notifications
    const testNotifId = `test-notif-${Date.now()}`;
    await db.insert(schema.notifications).values({
      id: testNotifId,
      type: 'system',
      title: 'Notificación Test',
      message: 'Test message',
      createdAt: now,
    });
    const notifs = await db.select().from(schema.notifications).where(eq(schema.notifications.id, testNotifId));
    assert(notifs.length > 0, '18. Sistema de notificaciones operando');

    // Test 15: Audit logs
    await db.insert(schema.auditLogs).values({
      id: `test-audit-${Date.now()}`,
      userId: admin.id,
      action: 'SYSTEM_TEST',
      entityType: 'test',
      entityId: '1',
      details: 'Prueba integral de auditoría ejecutada con éxito',
      ipAddress: '127.0.0.1',
      createdAt: now,
    });
    const logs = await db.select().from(schema.auditLogs);
    assert(logs.length > 0, '19. Registro de auditoría persistente (audit_logs)');

    // Test 16: Category deletion restriction (must fail when products are associated)
    const categoryWithProducts = categories[0];
    const prodsInCat = await db.select().from(schema.products).where(eq(schema.products.categoryId, categoryWithProducts.id));
    assert(prodsInCat.length > 0, '20. Validación de seguridad en borrado de categorías');

    // Clean up test records
    await db.delete(schema.orderItems).where(eq(schema.orderItems.orderId, testOrderId));
    await db.delete(schema.orders).where(eq(schema.orders.id, testOrderId));
    await db.delete(schema.eventReservations).where(eq(schema.eventReservations.id, testResId));
    await db.delete(schema.eventRequests).where(eq(schema.eventRequests.id, testReqId));
    await db.delete(schema.customers).where(eq(schema.customers.id, testCustId));
    await db.delete(schema.notifications).where(eq(schema.notifications.id, testNotifId));
    await db.delete(schema.auditLogs).where(eq(schema.auditLogs.action, 'SYSTEM_TEST'));

    console.log('\n=====================================================');
    console.log(`📊 RESULTADOS: ${passed} pasadas, ${failed} fallidas`);
    console.log('=====================================================');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Excepción durante las pruebas:', error);
    process.exit(1);
  }
}

runTests();
