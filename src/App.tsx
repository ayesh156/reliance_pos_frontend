import React, { useEffect } from 'react';
import './index.css';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { TooltipProvider } from './components/ui/tooltip';
import { OfflineSentinel } from './components/common/OfflineSentinel';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { useVersionCheck } from './hooks/useVersionCheck';

// Core 8 Retail POS Modules
import { Login } from './pages/Login';
import { QuickInvoicePage } from './pages/QuickInvoicePage';
import { InvoicesPage } from './pages/InvoicesPage';
import { Products } from './pages/Products';
import { ProductFormPage } from './pages/ProductFormPage';
import { AttributesPage } from './pages/AttributesPage';
import { BrandsPage } from './pages/BrandsPage';
import { CustomersPage } from './pages/CustomersPage';
import { ReportsPage } from './pages/ReportsPage';
import { Settings } from './pages/Settings';

function ThemedToastContainer() {
  const { resolvedTheme } = useTheme();
  return (
    <ToastContainer
      position="top-right"
      autoClose={3000}
      limit={3}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
      className="!z-[9999] !top-16 sm:!top-4 !right-3 sm:!right-4 !left-3 sm:!left-auto !w-auto max-w-[calc(100vw-24px)]"
      toastClassName="!w-full sm:!w-auto max-w-[calc(100vw-24px)] sm:max-w-md !rounded-xl"
      style={{ zIndex: 999999 }}
    />
  );
}

const RouteLoadingFallback = () => (
  <div className="min-h-screen bg-[#f8f8f6] dark:bg-[#09090b] flex items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <div className="size-8 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin" />
      <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Loading...</span>
    </div>
  </div>
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

/**
 * Root / entry guard:
 * Redirects directly to /login when unauthenticated, and directly to /system/quick-invoice when authenticated.
 */
function RootEntryRedirect() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <RouteLoadingFallback />;
  return <Navigate to={isAuthenticated ? '/system/quick-invoice' : '/login'} replace />;
}

function SystemLandingRedirect() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <RouteLoadingFallback />;
  return <Navigate to={isAuthenticated ? '/system/quick-invoice' : '/login'} replace />;
}

function RouteTracker() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && location.pathname.startsWith('/system')) {
      const fullPath = location.pathname + location.search;
      localStorage.setItem('reliance_last_active_route', fullPath);
    }
  }, [location, isAuthenticated]);

  return null;
}

function AdminPage({ children }: { children: React.ReactNode }) {
  return <Layout>{children}</Layout>;
}

export function App() {
  useVersionCheck();

  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <TooltipProvider delayDuration={150}>
            <OfflineSentinel />
            <ThemedToastContainer />
            <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <ScrollToTop />
              <RouteTracker />
              <ErrorBoundary>
                <React.Suspense fallback={<RouteLoadingFallback />}>
                  <Routes>
                    {/* Root & Auth Entry */}
                    <Route path="/" element={<RootEntryRedirect />} />
                    <Route path="/login" element={<Login />} />

                    {/* Convenience Redirects */}
                    <Route path="/dashboard" element={<Navigate to="/system/quick-invoice" replace />} />
                    <Route path="/invoices" element={<Navigate to="/system/invoices" replace />} />
                    <Route path="/products" element={<Navigate to="/system/products" replace />} />
                    <Route path="/products/new" element={<Navigate to="/system/products/new" replace />} />

                    {/* POS System Routes (/system/*) */}
                    <Route path="/system" element={<SystemLandingRedirect />} />

                    {/* 1. Quick Invoice (POS Cashier Terminal) */}
                    <Route
                      path="/system/quick-invoice"
                      element={
                        <ProtectedRoute requiredRole={['ADMIN', 'CASHIER']}>
                          <AdminPage>
                            <QuickInvoicePage />
                          </AdminPage>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/system/quick-checkout"
                      element={
                        <ProtectedRoute requiredRole={['ADMIN', 'CASHIER']}>
                          <AdminPage>
                            <QuickInvoicePage />
                          </AdminPage>
                        </ProtectedRoute>
                      }
                    />

                    {/* 2. Invoices */}
                    <Route
                      path="/system/invoices"
                      element={
                        <ProtectedRoute requiredRole={['ADMIN', 'CASHIER']}>
                          <AdminPage>
                            <InvoicesPage />
                          </AdminPage>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/system/sales-invoices"
                      element={<Navigate to="/system/invoices" replace />}
                    />

                    {/* 3. Products */}
                    <Route
                      path="/system/products"
                      element={
                        <ProtectedRoute requiredRole={['ADMIN', 'CASHIER']}>
                          <AdminPage>
                            <Products />
                          </AdminPage>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/system/products/new"
                      element={
                        <ProtectedRoute requiredRole={['ADMIN']}>
                          <AdminPage>
                            <ProductFormPage />
                          </AdminPage>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/system/products/:id/edit"
                      element={
                        <ProtectedRoute requiredRole={['ADMIN']}>
                          <AdminPage>
                            <ProductFormPage />
                          </AdminPage>
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/system/products/edit/:id"
                      element={
                        <ProtectedRoute requiredRole={['ADMIN']}>
                          <AdminPage>
                            <ProductFormPage />
                          </AdminPage>
                        </ProtectedRoute>
                      }
                    />

                    {/* 4. Categories & Attributes */}
                    <Route
                      path="/system/attributes"
                      element={
                        <ProtectedRoute requiredRole={['ADMIN']}>
                          <AdminPage>
                            <AttributesPage />
                          </AdminPage>
                        </ProtectedRoute>
                      }
                    />

                    {/* 5. Brands */}
                    <Route
                      path="/system/brands"
                      element={
                        <ProtectedRoute requiredRole={['ADMIN']}>
                          <AdminPage>
                            <BrandsPage />
                          </AdminPage>
                        </ProtectedRoute>
                      }
                    />

                    {/* 6. Customers */}
                    <Route
                      path="/system/customers"
                      element={
                        <ProtectedRoute requiredRole={['ADMIN', 'CASHIER']}>
                          <AdminPage>
                            <CustomersPage />
                          </AdminPage>
                        </ProtectedRoute>
                      }
                    />

                    {/* 7. Reports */}
                    <Route
                      path="/system/reports"
                      element={
                        <ProtectedRoute requiredRole={['ADMIN', 'CASHIER']}>
                          <AdminPage>
                            <ReportsPage />
                          </AdminPage>
                        </ProtectedRoute>
                      }
                    />

                    {/* 8. Settings */}
                    <Route
                      path="/system/settings"
                      element={
                        <ProtectedRoute requiredRole={['ADMIN']}>
                          <AdminPage>
                            <Settings />
                          </AdminPage>
                        </ProtectedRoute>
                      }
                    />

                    {/* Fallback */}
                    <Route path="*" element={<RootEntryRedirect />} />
                  </Routes>
                </React.Suspense>
              </ErrorBoundary>
            </BrowserRouter>
          </TooltipProvider>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
