import React from "react"
import { NavLink, useLocation } from "react-router-dom"
import {
  ShoppingBag,
  Settings,
  Tags,
  Award,
  Users,
  MonitorSmartphone,
  FileText,
  BarChart3,
} from "lucide-react"
import { useAuth } from "../contexts/AuthContext"

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "./ui/sidebar"

interface NavItem {
  label: string;
  path: string;
  icon: React.ElementType;
  roles?: string[];
}

// Core 8 Retail POS Modules
const mainNavItems: NavItem[] = [
  { label: "Quick Invoice", path: "/system/quick-invoice", icon: MonitorSmartphone },
  { label: "Invoices", path: "/system/invoices", icon: FileText },
  { label: "Products", path: "/system/products", icon: ShoppingBag },
  { label: "Categories", path: "/system/attributes", icon: Tags, roles: ["ADMIN"] },
  { label: "Brands", path: "/system/brands", icon: Award, roles: ["ADMIN"] },
  { label: "Customers", path: "/system/customers", icon: Users },
];

const bottomNavItems: NavItem[] = [
  { label: "Reports & Analytics", path: "/system/reports", icon: BarChart3 },
  { label: "Settings", path: "/system/settings", icon: Settings, roles: ["ADMIN"] },
];

export function AppSidebar() {
  const { user } = useAuth()
  const location = useLocation()

  const userRole = String(user?.role || "CASHIER").toUpperCase()

  const filterItem = (item: NavItem) => {
    if (userRole === "ADMIN" || userRole === "SUPER_ADMIN") return true
    if (item.roles && !item.roles.includes(userRole)) return false
    return true
  }

  const visibleMainNavItems = mainNavItems.filter(filterItem)
  const visibleBottomNavItems = bottomNavItems.filter(filterItem)

  const renderNavItem = (item: NavItem) => {
    const isActive =
      item.path === "/system/quick-invoice"
        ? location.pathname.startsWith("/system/quick-invoice") ||
          location.pathname.startsWith("/system/quick-checkout")
        : location.pathname.startsWith(item.path)

    return (
      <SidebarMenuItem key={item.path}>
        <SidebarMenuButton asChild isActive={isActive} tooltip={item.label}>
          <NavLink to={item.path} className="flex items-center gap-2.5 w-full">
            <item.icon className="size-4 shrink-0" />
            <span className="group-data-[collapsible=icon]:hidden truncate">
              {item.label}
            </span>
          </NavLink>
        </SidebarMenuButton>
      </SidebarMenuItem>
    )
  }

  return (
    <Sidebar collapsible="icon">
      {/* Brand Header */}
      <SidebarHeader className="border-b border-slate-100 dark:border-zinc-800/80 h-14 flex justify-center">
        <div className="flex items-center gap-2.5 px-1.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <div className="flex size-6 shrink-0 items-center justify-center overflow-hidden shadow-sm">
            <img
              src="/images/logo.jpg"
              alt="Reliance Logo"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain pointer-events-none"
            />
          </div>
          <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate font-display font-bold tracking-[0.16em] uppercase text-xs text-slate-900 dark:text-zinc-100">
              RELIANCE
            </span>
            <span className="truncate text-[8px] font-semibold tracking-wider text-slate-400 dark:text-zinc-500 uppercase">
              RETAIL POS
            </span>
          </div>
        </div>
      </SidebarHeader>

      {/* Nav Items */}
      <SidebarContent>
        <SidebarMenu>
          {visibleMainNavItems.map(renderNavItem)}

          <div className="my-2 border-t border-slate-100 dark:border-zinc-800/80" />

          {visibleBottomNavItems.map(renderNavItem)}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  )
}
