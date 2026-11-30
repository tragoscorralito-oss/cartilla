import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { FloatingActions } from './components/FloatingActions';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { api } from './services/api';

// Public pages
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { EventsPage } from './pages/EventsPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { EventTrackingPage } from './pages/EventTrackingPage';

// Admin pages
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminAgendaPage } from './pages/admin/AdminAgendaPage';
import { AdminEventsPage } from './pages/admin/AdminEventsPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

// Public layout wrapper
const PublicLayout: React.FC = () => {
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    api.getPublicSettings().then((res) => {
      if (res.success && res.business) {
        setSettings(res.business);
      }
    }).catch(() => {});
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <CartDrawer />
      <main className="flex-1">
        <Outlet />
      </main>
      <FloatingActions
        whatsapp={settings.business_whatsapp || '3571691305'}
        instagram={settings.business_instagram || 'Tragos.corralito'}
      />
      <Footer settings={settings} />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Store Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/catalogo" element={<CatalogPage />} />
              <Route path="/eventos" element={<EventsPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/pedido/:orderNumber" element={<OrderTrackingPage />} />
              <Route path="/evento/:requestCode" element={<EventTrackingPage />} />
            </Route>

            {/* Admin Login Route */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Admin Protected Panel */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="pedidos" element={<AdminOrdersPage />} />
              <Route path="productos" element={<AdminProductsPage />} />
              <Route path="categorias" element={<AdminCategoriesPage />} />
              <Route path="agenda" element={<AdminAgendaPage />} />
              <Route path="eventos" element={<AdminEventsPage />} />
              <Route path="clientes" element={<AdminCustomersPage />} />
              <Route path="configuracion" element={<AdminSettingsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
};

export default App;
