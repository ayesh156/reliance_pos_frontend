import type { AuthUser } from '../contexts/AuthContext';

export interface RoutePermissionMapping {
  route: string;
  actualPath: string;
  permission: string;
}

/**
 * Ordered list of Retail POS sidebar routes:
 * Quick Invoice, Invoices, Products, Categories, Brands, Customers, Reports, Settings
 */
export const ORDERED_SIDEBAR_ROUTES: RoutePermissionMapping[] = [
  { route: '/system/quick-invoice', actualPath: '/system/quick-invoice', permission: 'pos' },
  { route: '/system/invoices', actualPath: '/system/invoices', permission: 'invoices' },
  { route: '/system/products', actualPath: '/system/products', permission: 'products' },
  { route: '/system/attributes', actualPath: '/system/attributes', permission: 'categories' },
  { route: '/system/brands', actualPath: '/system/brands', permission: 'brands' },
  { route: '/system/customers', actualPath: '/system/customers', permission: 'customers' },
  { route: '/system/reports', actualPath: '/system/reports', permission: 'reports' },
  { route: '/system/settings', actualPath: '/system/settings', permission: 'settings' },
];

/**
 * Returns the default landing route immediately after login (/system/quick-invoice).
 */
export function getFirstAllowedRoute(user: AuthUser | null | undefined): string {
  if (!user) return '/login';

  const userRole = String(user.role || '').toUpperCase();
  if (userRole === 'ADMIN' || userRole === 'SUPER_ADMIN' || userRole === 'CASHIER') {
    return '/system/quick-invoice';
  }

  return '/system/quick-invoice';
}
