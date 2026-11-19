# 🍸 TRAGOS CORRALITO

> **Plataforma de comercio electrónico, catálogo digital y administración empresarial para venta de cócteles y servicios de barra móvil para eventos.**

---

## 🌟 1. Identidad Visual & Experiencia de Usuario

La plataforma fue diseñada bajo una estética premium, moderna y nocturna adaptada a la marca **TRAGOS CORRALITO**:

- **Paleta de Color:**
  - **Negro Profundo (`#08080c`, `#0e0e16`):** Fondo principal y superficies que transmiten exclusividad y ambientación de coctelería nocturna.
  - **Lila / Púrpura Eléctrico (`#A855F7`, `#C084FC`, `#9333EA`):** Color de identidad de marca, acentos de iluminación, botones de acción y efectos glow.
  - **Blanco & Grises (`#FFFFFF`, `#D4D4D8`):** Alto contraste, legibilidad perfecta y jerarquía tipográfica.
- **Microinteracciones:** Efectos hover en tarjetas de cócteles, badges dinámicos (*Más vendido*, *Recomendado*, *Nuevo*, *Sin stock*), modal interactivo con ingredientes, feedback de agregado al carrito con animaciones y confetti en confirmaciones de pedidos y reservas.
- **Mobile First & 100% Responsive:** Diseñado meticulosamente para que los clientes pidan cócteles desde sus celulares con la máxima fluidez, navegación mediante drawer táctil y tablas administrativas con scroll horizontal adaptativo.

---

## 🏗️ 2. Arquitectura del Sistema

```
catalogo-de-tragos/
├── backend/
│   ├── src/
│   │   ├── db/                 # Conexión Turso LibSQL, Drizzle Schema, Migraciones y Seed
│   │   ├── middleware/         # Autenticación JWT, verificación de roles, auditoría y manejo de errores
│   │   ├── routes/             # Endpoints REST (auth, productos, categorías, pedidos, eventos, métricas...)
│   │   ├── services/           # Notificaciones internas y lógica de negocio
│   │   ├── tests/              # Suite de pruebas automatizadas del sistema
│   │   └── index.ts            # Servidor Express, Helmet, CORS, Rate-limiting y servidor de estáticos
│   ├── uploads/                # Directorio de almacenamiento para fotografías de productos
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/         # Navbar, Footer, CartDrawer, CocktailModal...
│   │   ├── context/            # CartContext (persistencia en localStorage), AuthContext
│   │   ├── pages/              # Catálogo, Checkout, Seguimiento, Bar para Eventos
│   │   │   └── admin/          # Panel administrativo: Dashboard, Pedidos, Productos, Agenda FullCalendar...
│   │   ├── services/           # Cliente de API con fetch y tipado estricto
│   │   ├── types/              # Definiciones de TypeScript
│   │   ├── App.tsx             # Enrutamiento React Router
│   │   └── main.tsx            # Entrypoint con React Query
│   ├── public/                 # Favicon, Logotipo, robots.txt, sitemap.xml
│   ├── tailwind.config.js      # Configuración de colores Corralito y efectos glow
│   └── vite.config.ts          # Configuración Vite con Code-Splitting optimizado
├── render.yaml                 # Manifiesto oficial de despliegue en Render
├── .env.example                # Plantilla de variables de entorno documentadas
└── package.json                # Monorepo scripts (build, start, seed, test)
```

---

## 🗄️ 3. Base de Datos (13 Tablas Normalizadas con Drizzle ORM)

La base de datos utiliza **Turso / SQLite distribuido** mediante `@libsql/client`:

1. `users`: Administradores y staff con contraseñas hasheadas en `bcrypt`.
2. `categories`: Categorías de cócteles con ordenamiento personalizado e imágenes.
3. `products`: Tragos con precio, descripción, ingredientes, etiquetas e inventario.
4. `customers`: Registro consolidado de clientes, pedidos acumulados y total gastado.
5. `orders`: Pedidos de clientes con número único (`TC-YYYY-XXXX`), modalidad de entrega y estado.
6. `order_items`: Detalle de productos por pedido con precio histórico congelado.
7. `event_requests`: Solicitudes públicas de cotización de barra móvil con código único (`EVT-...`).
8. `event_reservations`: Reservas confirmadas con control de conflictos horarios en agenda.
9. `business_settings`: Datos del negocio, CBU, alias, horarios y teléfono de contacto.
10. `payment_methods`: Medios de pago habilitados (Transferencia bancaria, Efectivo, Mercado Pago).
11. `delivery_settings`: Tarifas y montos mínimos para entrega a domicilio y retiro en barra.
12. `notifications`: Notificaciones internas para la administración.
13. `audit_logs`: Trazabilidad y auditoría de operaciones administrativas con IP y timestamps.

---

## 🚀 4. Funcionalidades Principales

### 🍹 Para Clientes (Tienda Pública)
- **Catálogo Digital Dinámico:** Búsqueda en vivo por nombre o ingredientes, filtrado por categorías y etiquetas (*Más vendido*, *Recomendado*, *Nuevo*), y ordenamiento por precio o popularidad.
- **Ficha Detallada de Cóctel:** Modal con ingredientes, receta, fotografías de alta calidad y control de cantidades.
- **Carrito Persistente:** Almacenado localmente en el navegador (`localStorage`) para evitar pérdida de compras al refrescar la página.
- **Checkout Seguro:**
  - Validación y recálculo estricto de precios en el servidor backend (nunca se confía en importes del cliente).
  - Selección de Entrega a Domicilio (con costo de envío dinámico y validación de dirección) o Retiro en Barra.
  - Selección de Medio de Pago: Transferencia bancaria (con visualización de Alias y CBU) o Efectivo contra entrega.
- **Seguimiento de Pedido en Vivo (`/pedido/:orderNumber`):** Línea de tiempo visual del estado (*Pendiente*, *Confirmado*, *En preparación*, *En camino*, *Entregado*), comprobante imprimible y botón directo para consultar por WhatsApp.
- **BAR PARA EVENTOS (`/eventos`):** Formulario integral de contratación de barra para casamientos, cumpleaños y eventos corporativos con estimación de invitados, selección de paquete y código de seguimiento instantáneo.

### 🛡️ Para el Administrador (`/admin`)
- **Autenticación Blindada:** Login seguro con JWT en cookies HttpOnly y rate-limiting anti fuerza bruta.
- **Dashboard con Gráficos Dinámicos (Recharts):**
  - KPIs: Ventas del día, ventas del mes, facturación total, cantidad de pedidos y ticket promedio.
  - Gráficos interactivos: Evolución de ventas por día/semana/mes, horarios pico del bar, desglose de ingresos por categoría y ranking de tragos más vendidos.
  - Filtros temporales: Hoy, Ayer, Últimos 7 días, Últimos 30 días, Este mes, Mes anterior y Año.
- **Gestión de Tragos & Subida de Imágenes:** Altas, modificaciones, precios, stock disponible, etiquetas y carga de imágenes mediante Multer.
- **Gestión de Categorías:** Reordenamiento, creación y borrado seguro (restringido si contiene productos asociados).
- **Gestión de Pedidos:** Tabla filtrable por estado y forma de pago, visor de comprobante imprimible y cambio de estado con trazabilidad.
- **Agenda Dinámica con FullCalendar (`/admin/agenda`):**
  - Calendario mensual, semanal, diario y lista de eventos.
  - Detección automática de conflictos horarios al confirmar una reserva.
- **Cartera de Clientes:** Métrica de recurrencia, total gastado y desglose del historial de compras por cliente.
- **Configuración del Negocio:** Personalización de datos de transferencia (CBU/Alias), teléfono, WhatsApp, tarifas de envío y horarios de atención.

---

## 💻 5. Instrucciones de Instalación Local

### Requisitos previos:
- Node.js v18 o superior.
- Git.

### Pasos:

1. **Instalar dependencias de todo el proyecto:**
   ```bash
   npm run install:all
   ```

2. **Inicializar y sembrar la base de datos:**
   ```bash
   npm run db:seed
   ```
   *(Crea las 13 tablas, el usuario administrador y siembra 10 cócteles de autor, 7 categorías y configuraciones iniciales).*

3. **Ejecutar pruebas del sistema:**
   ```bash
   npm run test:system
   ```

4. **Compilar el proyecto completo:**
   ```bash
   npm run build
   ```

5. **Iniciar en modo desarrollo:**
   - Terminal 1 (Backend API):
     ```bash
     npm run dev:backend
     ```
   - Terminal 2 (Frontend Vite):
     ```bash
     npm run dev:frontend
     ```
   - Acceso:
     - Catálogo público: `http://localhost:5173`
     - Panel administrativo: `http://localhost:5173/admin/login`

6. **Iniciar en modo producción unificado:**
   ```bash
   npm start
   ```
   *(El backend sirve la API REST en `/api` y el frontend compilado en la raíz).*

---

## ☁️ 6. Despliegue en Render y Conexión con Turso

### A. Base de Datos en Turso (Cloud)
1. Instalar la CLI de Turso o ingresar a [turso.tech](https://turso.tech):
   ```bash
   turso db create tragos-corralito
   turso db show tragos-corralito --url
   turso db tokens create tragos-corralito
   ```
2. Obtener la `TURSO_DATABASE_URL` (ej: `libsql://tragos-corralito-tu-usuario.turso.io`) y el `TURSO_AUTH_TOKEN`.
   *(Nota: Si no se configuran estas variables, el sistema opera automáticamente con SQLite local persistente en `./data/corralito.db`).*

### B. Despliegue en Render
1. Subir el repositorio a GitHub.
2. En [Render Dashboard](https://dashboard.render.com), hacer clic en **New +** -> **Blueprint**.
3. Seleccionar el repositorio de GitHub. Render detectará automáticamente el archivo `render.yaml`.
4. Configurar las variables de entorno en Render:
   - `NODE_ENV`: `production`
   - `JWT_SECRET`: `(se genera automáticamente o especificar uno)`
   - `ADMIN_EMAIL`: `admin@tragoscorralito.com`
   - `ADMIN_PASSWORD`: `Admin123!` *(o tu contraseña deseada)*
   - `TURSO_DATABASE_URL`: `libsql://tragos-corralito-xxx.turso.io`
   - `TURSO_AUTH_TOKEN`: `tu_token_aqui`
5. Render ejecutará el Build (`npm run install:all && npm run build`) y levantará el servicio web monitoreando el health check en `/api/health`.

---

## 🔑 7. Credenciales Iniciales de Administración

- **URL de Acceso:** `/admin/login`
- **Email:** `admin@tragoscorralito.com`
- **Contraseña Inicial:** `Admin123!`
*(Modificable mediante las variables de entorno `ADMIN_EMAIL` y `ADMIN_PASSWORD` o desde la configuración del sistema).*
