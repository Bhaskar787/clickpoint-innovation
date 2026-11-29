"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { getNavItems } from "../dashboard/nav-config";
import { useSiteData } from "@/components/common/theme-provider";

interface AdminSidebarProps {
  collapsed: boolean;
  setCollapsed: (val: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (val: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setSelectedSectionId: (id: string | null) => void;
  unreadTestimonialsCount: number;
  unreadContactCount: number;
  unreadJobAppsCount: number;
  brandLogoUrl?: string;
  collapsedIconUrl?: string;
}

export function AdminSidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  activeTab,
  setActiveTab,
  setSelectedSectionId,
  unreadTestimonialsCount,
  unreadContactCount,
  unreadJobAppsCount,
  brandLogoUrl,
  collapsedIconUrl,
}: AdminSidebarProps) {
  const siteData = useSiteData();
  const effectiveBrandLogo =
    brandLogoUrl ||
    siteData?.navbar?.logo?.logoUrl ||
    "https://res.cloudinary.com/dapi1jlc/image/upload/v1785998195/clickpoint_innovation/c9olq47p41iy7wbkmgxf.png";
  const effectiveCollapsedIcon =
    collapsedIconUrl ||
    siteData?.settings?.collapsedLogoUrl ||
    siteData?.settings?.faviconUrl ||
    "/images/fav3.png";

  const navItems = getNavItems(
    unreadTestimonialsCount,
    unreadContactCount,
    unreadJobAppsCount
  );

  return (
    <>
      {/* Mobile Drawer Overlay Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 dark:bg-black/40 backdrop-blur-[2px] lg:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      <aside
        className={`surface-night fixed top-0 left-0 z-50 h-screen border-r border-white/[0.06] flex flex-col justify-between transition-all duration-300 ${
          mobileOpen ? "translate-x-0 w-64 shadow-2xl" : "-translate-x-full lg:translate-x-0"
        } ${collapsed ? "lg:w-20" : "lg:w-64"}`}
      >
        {/* Sidebar Header & Brand Logo */}
        <div className="h-16 shrink-0 flex items-center justify-between px-5 border-b border-white/[0.06]">
          <Link href="/" className="flex items-center gap-2 overflow-hidden">
            {!collapsed ? (
              <Image
                src={effectiveBrandLogo}
                alt="Clickpoint Innovation"
                width={1236}
                height={317}
                priority
                unoptimized
                className="h-8 w-auto max-w-[180px] object-contain transition-transform hover:scale-105"
              />
            ) : (
              <Image
                src={effectiveCollapsedIcon}
                alt="Clickpoint Innovation"
                width={100}
                height={100}
                priority
                unoptimized
                className="h-8 w-8 object-contain transition-transform hover:scale-110"
              />
            )}
          </Link>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white transition-colors"
            aria-label="Close menu drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Items List */}
        <div className="flex-1 overflow-y-auto min-h-0 py-4 px-3 space-y-6 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.15)_transparent]">
          {navItems.map((group) => (
            <div key={group.group}>
              {!collapsed && (
                <p className="px-3 text-[10px] font-medium uppercase tracking-[0.18em] text-white/35 mb-2.5 truncate">
                  {group.group}
                </p>
              )}
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => {
                          setActiveTab(item.id);
                          setSelectedSectionId(null);
                          setMobileOpen(false);
                        }}
                        className={`relative w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${
                          isActive
                            ? "bg-white/[0.08] text-white before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-accent-500 [&>svg]:text-accent-400"
                            : "text-white/60 hover:bg-white/[0.05] hover:text-white"
                        }`}
                        title={collapsed ? item.label : undefined}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed && (
                          <div className="flex-1 flex items-center justify-between overflow-hidden text-left">
                            <span className="truncate">{item.label}</span>
                            {item.badge && (
                              <span
                                className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-semibold shrink-0 ${
                                  item.id === "testimonials-page"
                                    ? "bg-accent-500 text-night"
                                    : item.id === "job-applied"
                                    ? "bg-emerald-400 text-night"
                                    : "bg-white/10 text-white/70"
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </div>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Desktop Collapsed Toggle */}
        <div className="shrink-0 p-3 border-t border-white/[0.06] hidden lg:block">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-2 rounded-lg py-2.5 px-3 text-[12px] font-medium text-white/50 hover:bg-white/[0.05] hover:text-white transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
