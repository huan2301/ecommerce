import * as React from "react";
import { Link } from "react-router";
import {
  IconChartBar,
  IconDashboard,
  IconPackage,
  IconShoppingCart,
  IconUsers,
  IconSettings,
  IconHelp,
  IconTag,
  IconStar,
} from "@tabler/icons-react";

import { NavMain } from "@/components/dashboard/nav-main";
import { NavSecondary } from "@/components/dashboard/nav-secondary";
import { NavUser } from "@/components/dashboard/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useAuthStore } from "@/stores/useAuthStore";

const navMain = [
  { title: "Tổng quan",    url: "/dashboard",          icon: IconDashboard },
  { title: "Sản phẩm",     url: "/dashboard/products", icon: IconPackage   },
  { title: "Đơn hàng",     url: "/dashboard/orders",   icon: IconShoppingCart },
  { title: "Khách hàng",   url: "/dashboard/users",    icon: IconUsers     },
  { title: "Danh mục",     url: "/dashboard/categories", icon: IconTag     },
  { title: "Đánh giá",     url: "/dashboard/reviews",  icon: IconStar      },
  { title: "Thống kê",     url: "/dashboard/analytics", icon: IconChartBar },
];

const navSecondary = [
  { title: "Cài đặt",  url: "/dashboard/settings", icon: IconSettings },
  { title: "Trợ giúp", url: "#",                   icon: IconHelp     },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuthStore();

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild 
              style={{ padding: "0.375rem" }}>
              <Link to="/" className="flex items-center gap-2">
                <span className="text-lg font-bold leading-none">
                  MOJI<span className="text-rose-500">.</span>
                </span>
                <span className="text-xs text-muted-foreground">Admin</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={navMain} />
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>

      <SidebarFooter>
        <NavUser
          user={{
            name: user?.displayName ?? "Admin",
            email: user?.email ?? "",
            avatar: user?.avatarUrl ?? "",
          }}
        />
      </SidebarFooter>
    </Sidebar>
  );
}