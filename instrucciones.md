# PROYECTO: TRAGOS CORRALITO
## Plataforma de comercio electrónico, catálogo digital y administración empresarial.

Asume el rol de un equipo senior de desarrollo de software compuesto por:

- Software Architect.
- Senior React Developer.
- Senior Node.js Developer.
- UI/UX Designer.
- Database Engineer.
- Cybersecurity Engineer.
- DevOps Engineer.

Tu objetivo es diseñar, desarrollar e implementar una plataforma web full-stack profesional, moderna, segura, escalable y completamente funcional para una empresa de venta de tragos y servicios de barra para eventos denominada TRAGOS CORRALITO.

IMPORTANTE:

No quiero una demostración visual, un prototipo ni una landing page estática.

Necesito un sistema real, funcional, conectado a una base de datos persistente, con operaciones CRUD, autenticación segura, gestión comercial, procesamiento de pedidos, estadísticas y administración de reservas.

Debes desarrollar el proyecto completo, probar sus funcionalidades y preparar su despliegue en Render.

No dejes funcionalidades simuladas, botones sin funcionamiento, datos ficticios permanentes ni secciones incompletas.

Si alguna integración necesita credenciales externas, implementa su estructura de integración y documenta las variables necesarias sin inventar credenciales.

---

# 1. IDENTIDAD VISUAL Y EXPERIENCIA DE USUARIO

Marca: TRAGOS CORRALITO.

Utilizar el logotipo proporcionado como recurso principal de identidad visual.

La identidad visual debe construirse tomando como referencia:

- Negro como color principal.
- Lila como color de identidad.
- Blanco para contraste y legibilidad.
- Grises oscuros para superficies secundarias.
- Gradientes sutiles para elementos destacados.

La estética debe transmitir:

- Modernidad.
- Exclusividad.
- Diversión.
- Profesionalismo.
- Experiencia nocturna.
- Calidad comercial.

Diseñar una interfaz visualmente atractiva, con una estética premium y contemporánea.

Evitar diseños genéricos de plantillas administrativas.

Utilizar componentes dinámicos de React Bits para enriquecer la experiencia visual, siempre que sean compatibles con la arquitectura y no perjudiquen el rendimiento.

Incorporar:

- Microinteracciones.
- Animaciones suaves.
- Transiciones.
- Efectos hover.
- Tarjetas interactivas.
- Modales.
- Skeleton loaders.
- Notificaciones toast.
- Estados de carga.
- Estados vacíos.
- Feedback visual de las acciones.

Las animaciones deben ser sutiles y no perjudicar la accesibilidad.

Toda la plataforma debe ser completamente responsive.

Optimizar especialmente para dispositivos móviles, ya que gran parte de los clientes accederán desde sus teléfonos.

---

# 2. ARQUITECTURA DEL PROYECTO

Tecnologías obligatorias:

FRONTEND:
- React.
- Vite.
- JavaScript o TypeScript.
- Tailwind CSS 3.
- React Bits.
- React Router.
- TanStack Query.
- React Hook Form.
- Zod.
- Recharts.
- FullCalendar.
- Lucide React.

BACKEND:
- Node.js.
- Express.
- API REST.
- Validación de datos con Zod.
- Autenticación segura.
- Middleware de autorización.
- Manejo centralizado de errores.

BASE DE DATOS:
- Turso.
- SQLite distribuido.
- Drizzle ORM.
- Migraciones versionadas.

SEGURIDAD:
- bcrypt.
- JWT.
- Cookies HttpOnly.
- Helmet.
- CORS configurado.
- Rate limiting.
- Validación y sanitización de entradas.

DESPLIEGUE:
- Render.
- GitHub.

Separar claramente frontend, backend, componentes, servicios, controladores, middlewares, modelos y configuración.

Crear una arquitectura modular, mantenible y escalable.

---

# 3. ESTRUCTURA DEL CATÁLOGO PÚBLICO

Crear una página principal comercial que funcione como catálogo digital de Tragos Corralito.

La experiencia del cliente debe ser sencilla, intuitiva y orientada a concretar ventas.

## 3.1 Encabezado

Incluir:

- Logotipo.
- Inicio.
- Catálogo.
- Categorías.
- Eventos.
- Contacto.
- Carrito de compras.

En dispositivos móviles implementar menú hamburguesa.

Agregar un acceso visible al carrito con indicador de cantidad de productos.

## 3.2 Hero principal

Diseñar una sección visual destacada con:

- Imagen o composición gráfica relacionada con tragos.
- Nombre de la marca.
- Frase comercial.
- Botón "Ver catálogo".
- Botón "Solicitar barra para eventos".

## 3.3 Categorías

El administrador podrá crear, editar, eliminar y ordenar categorías.

Ejemplos iniciales:

- Clásicos.
- Gin.
- Vodka.
- Fernet.
- Mojitos.
- Especiales.
- Sin alcohol.

Estas categorías son ejemplos y deben poder modificarse desde administración.

Mostrar las categorías mediante tarjetas visuales dinámicas.

Al seleccionar una categoría, filtrar automáticamente los productos correspondientes.

## 3.4 Productos

Cada trago debe contar con:

- Identificador.
- Nombre.
- Descripción.
- Fotografía.
- Precio.
- Categoría.
- Disponibilidad.
- Estado activo/inactivo.
- Etiquetas opcionales.
- Fecha de creación.
- Fecha de actualización.

El administrador podrá gestionar completamente cada producto.

El catálogo público debe mostrar:

- Fotografía.
- Nombre.
- Descripción breve.
- Precio.
- Categoría.
- Disponibilidad.
- Botón agregar al carrito.

Agregar etiquetas visuales:

- Más vendido.
- Nuevo.
- Recomendado.
- Sin stock.

Las etiquetas deben depender de datos reales o de configuraciones administrativas.

Implementar búsqueda por nombre y filtros por categoría.

Agregar ordenamiento por:

- Precio menor a mayor.
- Precio mayor a menor.
- Más vendidos.
- Novedades.

Los productos sin disponibilidad no deben poder agregarse al carrito.

---

# 4. SISTEMA DE COMPRAS Y CARRITO

Implementar un sistema de comercio electrónico completamente funcional.

## 4.1 Carrito

El usuario podrá:

- Agregar productos.
- Seleccionar cantidades.
- Aumentar cantidades.
- Disminuir cantidades.
- Eliminar productos.
- Visualizar subtotales.
- Consultar el total.

El carrito debe actualizarse dinámicamente sin recargar la página.

Persistir el carrito localmente para evitar que se pierda al actualizar el navegador.

## 4.2 Checkout

Crear un proceso de compra simple y profesional.

Solicitar:

- Nombre y apellido.
- Teléfono.
- Correo electrónico (opcional).
- Dirección de entrega (si corresponde).
- Modalidad de recepción.
- Observaciones del pedido.

Permitir configurar modalidades de entrega y retiro desde el panel administrativo.

Mostrar un resumen completo:

- Productos.
- Cantidades.
- Precios unitarios.
- Subtotales.
- Costos adicionales.
- Total.

## 4.3 Métodos de pago

Preparar una arquitectura de pagos extensible.

Implementar inicialmente:

- Transferencia bancaria.
- Pago en efectivo, según modalidad habilitada.

Preparar integración con Mercado Pago mediante su API oficial.

No simular pagos aprobados.

Cuando se integre Mercado Pago, validar las notificaciones mediante webhooks y verificar las transacciones desde el backend.

El administrador podrá configurar los métodos de pago disponibles.

## 4.4 Gestión de pedidos

Cada compra debe generar:

- Número único de pedido.
- Fecha y hora.
- Datos del cliente.
- Detalle de productos.
- Cantidades.
- Precio individual.
- Total.
- Método de pago.
- Estado de pago.
- Estado del pedido.

Estados del pedido:

- Pendiente.
- Confirmado.
- En preparación.
- Listo para entregar.
- En camino.
- Entregado.
- Cancelado.

Crear una pantalla de confirmación de compra.

Implementar una página de consulta de pedido mediante un identificador seguro.

El administrador debe poder modificar los estados de los pedidos.

Registrar un historial de cambios.

IMPORTANTE:

Los precios y totales deben calcularse y verificarse siempre en el backend. Nunca confiar en los importes enviados por el navegador.

---

# 5. SOLICITUD DE BARRA PARA EVENTOS

Esta funcionalidad es fundamental para el negocio.

Crear una sección pública denominada:

"BAR PARA EVENTOS".

Debe permitir que los clientes soliciten el servicio de barra para celebraciones y acontecimientos.

Incluir un formulario profesional con:

- Nombre y apellido.
- Teléfono.
- Correo electrónico.
- Tipo de evento.
- Fecha del evento.
- Hora de inicio.
- Hora de finalización.
- Ubicación.
- Cantidad estimada de invitados.
- Tipo de servicio solicitado.
- Descripción adicional.

Tipos de eventos sugeridos:

- Cumpleaños.
- Casamientos.
- Eventos empresariales.
- Fiestas privadas.
- Graduaciones.
- Otros.

Permitir adjuntar información adicional cuando corresponda.

Al enviar el formulario:

1. Validar los datos.
2. Comprobar disponibilidad de fecha.
3. Registrar la solicitud en Turso.
4. Generar un identificador de reserva.
5. Mostrar confirmación al cliente.
6. Incorporar automáticamente la solicitud al panel administrativo.

Estados de las solicitudes:

- Nueva solicitud.
- Pendiente de revisión.
- Contactado.
- Presupuesto enviado.
- Confirmado.
- Finalizado.
- Cancelado.

IMPORTANTE:

Una solicitud no representa una reserva confirmada.

La fecha solamente debe quedar bloqueada cuando el administrador confirme el evento.

---

# 6. PANEL ADMINISTRATIVO

Desarrollar un dashboard independiente y protegido.

Ruta sugerida:

/admin

Debe ser accesible exclusivamente mediante autenticación.

No implementar registro público de administradores.

El primer usuario administrador debe crearse mediante un procedimiento seguro de inicialización y variables de entorno.

El panel administrativo debe ser completamente responsive.

Diseñar una interfaz profesional con:

- Sidebar adaptable.
- Navegación.
- Barra superior.
- Perfil administrativo.
- Notificaciones.
- Accesos rápidos.
- Panel de contenido.

En móviles, transformar el sidebar en navegación desplegable.

## 6.1 Dashboard principal

Mostrar información comercial actualizada desde Turso.

Indicadores:

- Ventas del día.
- Ventas del mes.
- Ventas totales.
- Cantidad de pedidos.
- Pedidos pendientes.
- Ticket promedio.
- Eventos solicitados.
- Eventos confirmados.

Agregar variaciones porcentuales respecto del período anterior cuando existan datos comparables.

## 6.2 Gráficos y métricas

Utilizar Recharts.

Crear gráficos dinámicos para visualizar:

1. Ventas por día.
2. Ventas por semana.
3. Ventas por mes.
4. Ventas por hora.
5. Cantidad de pedidos.
6. Ingresos por categoría.
7. Productos más vendidos.
8. Productos menos vendidos.

Incorporar filtros por:

- Hoy.
- Ayer.
- Últimos 7 días.
- Últimos 30 días.
- Este mes.
- Mes anterior.
- Año actual.
- Rango personalizado.

Los gráficos deben actualizarse según los filtros seleccionados.

## 6.3 Gestión de productos

Crear un módulo completo de productos.

Funcionalidades:

- Crear producto.
- Editar producto.
- Eliminar producto.
- Activar/desactivar producto.
- Modificar precio.
- Cambiar categoría.
- Subir fotografía.
- Cambiar fotografía.
- Modificar descripción.
- Gestionar disponibilidad.
- Buscar productos.
- Filtrar productos.

Implementar formularios con validaciones.

Solicitar confirmación antes de eliminar registros.

Preferir desactivación lógica para conservar el historial comercial.

## 6.4 Gestión de categorías

Crear módulo de categorías.

Permitir:

- Crear categorías.
- Editar categorías.
- Eliminar categorías sin productos asociados.
- Asignar imágenes.
- Modificar orden de aparición.
- Activar/desactivar categorías.

## 6.5 Gestión de pedidos

Crear una sección para visualizar todos los pedidos.

Mostrar:

- Número de pedido.
- Cliente.
- Fecha.
- Hora.
- Productos.
- Cantidades.
- Total.
- Método de pago.
- Estado.

Agregar filtros por:

- Fecha.
- Cliente.
- Estado.
- Método de pago.

Permitir consultar el detalle completo.

Permitir actualizar estados.

Agregar opción para imprimir o generar comprobantes de pedido.

## 6.6 Gestión de clientes

Crear un módulo de clientes.

Registrar automáticamente los clientes que realizan compras.

Mostrar:

- Nombre.
- Teléfono.
- Correo.
- Cantidad de pedidos.
- Total gastado.
- Última compra.

Permitir consultar el historial de pedidos de cada cliente.

Evitar duplicaciones mediante identificación por teléfono y/o correo electrónico.

No exponer públicamente información personal de clientes.

---

# 7. AGENDA DINÁMICA DE EVENTOS

Implementar FullCalendar.

Esta funcionalidad debe permitir administrar las solicitudes y reservas de eventos desde un calendario visual.

Crear vistas:

- Mensual.
- Semanal.
- Diaria.
- Lista de eventos.

Cada evento debe mostrar:

- Nombre del cliente.
- Tipo de evento.
- Fecha.
- Hora.
- Ubicación.
- Cantidad de invitados.
- Estado de la solicitud.

Utilizar colores diferentes según el estado.

Permitir:

- Consultar detalles.
- Confirmar reservas.
- Cancelar reservas.
- Modificar fechas.
- Modificar horarios.
- Agregar observaciones internas.
- Registrar información comercial.
- Consultar solicitudes pendientes.

Al confirmar un evento, verificar que no exista un conflicto de disponibilidad.

Permitir configurar desde administración:

- Días disponibles.
- Horarios disponibles.
- Duración mínima.
- Días bloqueados.
- Fechas especiales.

Evitar que dos eventos confirmados ocupen el mismo horario cuando la capacidad operativa configurada no lo permita.

Crear también una vista de solicitudes pendientes independiente del calendario.

---

# 8. CONFIGURACIÓN GENERAL DEL NEGOCIO

Crear una sección de configuración administrativa.

Permitir modificar:

- Nombre comercial.
- Logotipo.
- Descripción.
- Teléfono.
- WhatsApp.
- Correo electrónico.
- Redes sociales.
- Dirección.
- Métodos de pago.
- Modalidades de entrega.
- Horarios de atención.
- Moneda.

Configurar inicialmente:

Moneda: Peso argentino (ARS).
Zona horaria: America/Argentina/Cordoba.
Idioma: Español.

Todos los registros de fecha y hora deben manejar correctamente la zona horaria.

Implementar configuración de:

- Precio de entrega.
- Monto mínimo de compra.
- Disponibilidad de productos.
- Datos para transferencias.
- Mensajes comerciales.

---

# 9. SISTEMA DE NOTIFICACIONES

Implementar notificaciones internas para el administrador.

Notificar cuando:

- Ingresa una compra.
- Se genera una nueva solicitud de evento.
- Un cliente cancela un pedido.
- Se confirma una reserva.
- Existe una modificación importante.

Preparar integración con WhatsApp y correo electrónico para futuras notificaciones automáticas.

Las notificaciones deben estar asociadas a eventos reales del sistema.

---

# 10. BASE DE DATOS TURSO

Diseñar una estructura relacional normalizada.

Crear las siguientes tablas:

1. users
2. products
3. categories
4. orders
5. order_items
6. customers
7. event_requests
8. event_reservations
9. business_settings
10. payment_methods
11. delivery_settings
12. notifications
13. audit_logs

Definir correctamente:

- Primary Keys.
- Foreign Keys.
- Índices.
- Restricciones.
- Relaciones.
- Timestamps.
- Estados.
- Integridad referencial.

Implementar migraciones con Drizzle ORM.

Las operaciones comerciales deben preservar los precios históricos.

Por ejemplo, modificar el precio de un producto no debe modificar el importe de pedidos anteriores.

Implementar transacciones para operaciones críticas como la creación de pedidos y sus respectivos artículos.

No almacenar contraseñas en texto plano.

No almacenar datos bancarios sensibles de clientes.

---

# 11. SEGURIDAD

La seguridad es un requisito obligatorio.

Implementar:

AUTENTICACIÓN:

- Login seguro.
- Contraseñas hasheadas con bcrypt.
- JWT.
- Cookies HttpOnly.
- Cookies Secure en producción.
- Protección SameSite.
- Expiración de sesiones.
- Cierre de sesión.
- Protección de rutas privadas.

AUTORIZACIÓN:

- No permitir acceso público al panel administrativo.
- Verificar permisos en el backend.
- No confiar únicamente en las protecciones del frontend.
- No permitir que un cliente modifique información administrativa.

PROTECCIÓN DE API:

- Helmet.
- Rate limiting.
- Validación de parámetros.
- Validación de formularios.
- Control de tipos de datos.
- Protección contra SQL Injection.
- Protección contra XSS.
- Protección CSRF cuando corresponda a la estrategia de autenticación.
- CORS restringido al dominio autorizado.

DATOS:

- Variables sensibles mediante variables de entorno.
- No exponer tokens.
- No exponer credenciales de Turso.
- No incluir secretos en GitHub.
- Validar todas las operaciones desde el backend.
- Registrar operaciones administrativas importantes.

Implementar mensajes de error seguros sin revelar información interna.

---

# 12. RESPONSIVE DESIGN

La plataforma debe funcionar correctamente en:

- Smartphones.
- Tablets.
- Notebooks.
- Computadoras de escritorio.

Diseñar Mobile First.

Requisitos:

- Catálogo adaptable.
- Tarjetas reorganizables.
- Carrito optimizado para móviles.
- Checkout sencillo.
- Formularios accesibles.
- Tablas administrativas adaptables.
- Gráficos responsivos.
- Calendario adaptable.
- Navegación móvil intuitiva.

Evitar desplazamientos horizontales innecesarios.

Mantener una excelente experiencia de usuario en pantallas pequeñas.

---

# 13. SEO Y RENDIMIENTO

Implementar:

- Meta titles.
- Meta descriptions.
- Open Graph.
- URLs amigables.
- Sitemap.
- Robots.txt.
- Imágenes optimizadas.
- Lazy loading.
- Code splitting.
- Carga diferida de componentes pesados.
- Estados de carga.
- Manejo de errores de red.

Optimizar Core Web Vitals.

Implementar accesibilidad básica mediante buenas prácticas semánticas y navegación por teclado.

---

# 14. DESPLIEGUE EN RENDER

Preparar el proyecto para despliegue real.

Configurar:

FRONTEND:
React + Vite.

BACKEND:
Node.js + Express.

BASE DE DATOS:
Turso.

Preparar los servicios de Render necesarios.

Crear:

- render.yaml.
- package.json.
- Configuración de producción.
- Variables de entorno.
- Health check.
- Configuración de CORS.
- Scripts de build.
- Scripts de migración.
- Configuración de inicio.

Variables de entorno esperadas:

NODE_ENV
PORT
TURSO_DATABASE_URL
TURSO_AUTH_TOKEN
JWT_SECRET
FRONTEND_URL
ADMIN_EMAIL
ADMIN_PASSWORD
MERCADOPAGO_ACCESS_TOKEN
MERCADOPAGO_WEBHOOK_SECRET

Las variables que correspondan a integraciones opcionales deben poder quedar sin configurar hasta que se habiliten.

Nunca incluir valores sensibles reales en los archivos del repositorio.

Documentar el procedimiento completo para conectar GitHub, Render y Turso.

---

# 15. TESTING Y CONTROL DE CALIDAD

No finalizar el desarrollo hasta realizar pruebas.

Verificar:

1. Login administrativo.
2. Protección de rutas.
3. Creación de categorías.
4. Edición de categorías.
5. Creación de productos.
6. Edición de productos.
7. Carga de imágenes.
8. Actualización de precios.
9. Disponibilidad de productos.
10. Agregado al carrito.
11. Modificación de cantidades.
12. Checkout.
13. Creación de pedidos.
14. Actualización de estados.
15. Registro de clientes.
16. Solicitudes de eventos.
17. Agenda dinámica.
18. Confirmación de reservas.
19. Validación de conflictos horarios.
20. Actualización de estadísticas.
21. Filtros por fecha.
22. Responsive design.
23. Seguridad de API.
24. Persistencia de datos.

Corregir errores encontrados.

No considerar terminada una funcionalidad simplemente porque su interfaz visual funciona.

Comprobar que las operaciones realmente se ejecutan y persisten en Turso.

---

# 16. ENTREGABLES FINALES

Al finalizar, entregar:

1. Aplicación frontend completa.
2. Backend funcional.
3. Base de datos conectada.
4. Migraciones de base de datos.
5. Panel administrativo.
6. Catálogo público.
7. Carrito de compras.
8. Checkout.
9. Gestión de pedidos.
10. Agenda de eventos.
11. Sistema de métricas.
12. Sistema de autenticación.
13. Documentación técnica.
14. Archivo .env.example.
15. Archivo render.yaml.
16. README.md.
17. Instrucciones de instalación.
18. Instrucciones de despliegue.
19. Credenciales iniciales mediante configuración segura.
20. Resultados de las pruebas realizadas.

---

# 17. METODOLOGÍA DE EJECUCIÓN

Trabaja de forma autónoma y ordenada.

FASE 1: Analizar el proyecto y definir la arquitectura.

FASE 2: Diseñar el sistema visual y los componentes reutilizables.

FASE 3: Implementar la base de datos y sus migraciones.

FASE 4: Desarrollar el backend y las API.

FASE 5: Desarrollar el catálogo público.

FASE 6: Desarrollar carrito y checkout.

FASE 7: Desarrollar el panel administrativo.

FASE 8: Implementar métricas y agenda de eventos.

FASE 9: Implementar seguridad.

FASE 10: Realizar pruebas integrales.

FASE 11: Preparar despliegue en Render.

No detenerte después de crear la arquitectura o el diseño.

Continuar hasta completar todas las funcionalidades solicitadas.

Si encontrás errores, investigarlos y solucionarlos antes de continuar.

No reemplazar funcionalidades complejas por implementaciones ficticias.

No eliminar funcionalidades solicitadas para simplificar el desarrollo.

Si una decisión técnica no está especificada, seleccionar la alternativa más segura, mantenible y compatible con la arquitectura.

Al finalizar, proporcionar un informe que indique:

- Funcionalidades implementadas.
- Funcionalidades verificadas.
- Estado de la base de datos.
- Estado de seguridad.
- Estado del despliegue.
- Variables pendientes de configuración.
- Integraciones externas pendientes.

OBJETIVO FINAL:

Entregar una plataforma comercial profesional para TRAGOS CORRALITO, donde cualquier cliente pueda descubrir tragos, realizar pedidos y solicitar una barra para eventos desde su teléfono o computadora.

El propietario debe poder administrar absolutamente toda la operación desde un único panel administrativo.

El resultado debe tener calidad de producto comercial, no de proyecto de práctica.