import { Link } from "react-router";
import { IconBell, IconExternalLink } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";

export function SiteHeader({ title = "Tổng quan" }: { title?: string }) {
  return (
    <header className="flex h-[--header-height] shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mx-2 h-4" />
        <h1 className="text-base font-medium">{title}</h1>

        <div className="ml-auto flex items-center gap-2">
          {/* Notification bell */}
          <Button variant="ghost" size="icon" className="relative">
            <IconBell className="size-4" />
            <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 text-[10px] flex items-center justify-center bg-rose-500">
              3
            </Badge>
          </Button>

          {/* Link ra trang chủ */}
          <Button variant="outline" size="sm" asChild>
            <Link to="/" className="hidden sm:flex items-center gap-1">
              <IconExternalLink className="size-3.5" />
              Xem cửa hàng
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}