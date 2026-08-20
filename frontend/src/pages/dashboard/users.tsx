import { useEffect, useState } from "react";
import { IconSearch, IconShield, IconShieldOff } from "@tabler/icons-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/dashboard/site-header";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import api from "@/lib/axios";
import type { User } from "@/types/user";

export default function DashboardUsers() {
  const [users, setUsers]       = useState<User[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [page, setPage]         = useState(1);
  const [total, setTotal]       = useState(0);
  const [toggling, setToggling] = useState<string | null>(null);
  const limit = 15;

  const fetch = async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = { page, limit };
      if (search) params.search = search;
      const { data } = await api.get("/admin/users", { params });
      setUsers(data.users);
      setTotal(data.total);
    } catch { toast.error("Lỗi tải danh sách khách hàng"); }
    finally  { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [page]);

  const toggleAdmin = async (userId: string, current: boolean) => {
    setToggling(userId);
    try {
      await api.patch(`/admin/users/${userId}/role`, { admin: !current });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, admin: !current } : u));
      toast.success(current ? "Đã thu hồi quyền admin" : "Đã cấp quyền admin");
    } catch { toast.error("Không thể thay đổi quyền"); }
    finally  { setToggling(null); }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <SidebarProvider style={{ "--sidebar-width": "calc(var(--spacing) * 72)", "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Quản lý khách hàng" />
        <div className="flex flex-col gap-4 p-4 lg:p-6">

          <div className="flex gap-2">
            <div className="relative max-w-sm flex-1">
              <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input placeholder="Tên, email, SĐT..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === "Enter" && fetch()}
                className="pl-9" />
            </div>
            <Button variant="outline" onClick={fetch}>Tìm</Button>
          </div>

          <div className="rounded-xl border bg-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Người dùng</TableHead>
                  <TableHead>Số điện thoại</TableHead>
                  <TableHead>Quyền</TableHead>
                  <TableHead>Ngày đăng ký</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 5 }).map((_, j) => (
                        <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-24" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                      Không tìm thấy người dùng
                    </TableCell>
                  </TableRow>
                ) : users.map(u => (
                  <TableRow key={u._id} className="hover:bg-muted/30">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={u.avatarUrl} />
                          <AvatarFallback className="bg-black text-white text-xs">
                            {u.displayName?.[0]?.toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{u.displayName}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{u.phone ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant={u.admin ? "default" : "secondary"}>
                        {u.admin ? "Admin" : "Khách hàng"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(u.createdAt!).toLocaleDateString("vi-VN")}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <Button
                          variant="ghost" size="sm"
                          className={u.admin ? "text-rose-500 hover:bg-rose-50" : "text-blue-600 hover:bg-blue-50"}
                          disabled={toggling === u._id}
                          onClick={() => toggleAdmin(u._id, !!u.admin)}
                        >
                          {u.admin
                            ? <><IconShieldOff className="size-3.5 mr-1" />Thu hồi Admin</>
                            : <><IconShield className="size-3.5 mr-1" />Cấp Admin</>
                          }
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t">
                <p className="text-sm text-muted-foreground">Trang {page}/{totalPages} — {total} người dùng</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Trước</Button>
                  <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Sau</Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}