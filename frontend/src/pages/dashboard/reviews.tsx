import { useEffect, useState } from "react";
import { IconStar, IconTrash, IconEye } from "@tabler/icons-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/dashboard/site-header";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import api from "@/lib/axios";

interface Review {
  _id: string;
  product: { _id: string; name: string; images: { url: string }[] };
  user: { _id: string; displayName: string; avatarUrl?: string };
  rating: number;
  comment?: string;
  createdAt: string;
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex">
      {Array.from({ length: 5 }, (_, i) => (
        <IconStar key={i} className={`size-3.5 ${i < rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
      ))}
    </div>
  );
}

export default function DashboardReviews() {
  const [reviews, setReviews]   = useState<Review[]>([]);
  const [loading, setLoading]   = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage]         = useState(1);
  const [total, setTotal]       = useState(0);
  const limit = 15;

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/reviews", { params: { page, limit } });
      setReviews(data.reviews);
      setTotal(data.total);
    } catch { toast.error("Lỗi tải đánh giá"); }
    finally  { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [page]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/admin/reviews/${deleteId}`);
      toast.success("Đã xóa đánh giá");
      setDeleteId(null);
      fetch();
    } catch { toast.error("Không thể xóa"); }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <SidebarProvider style={{ "--sidebar-width": "calc(var(--spacing) * 72)", "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Quản lý đánh giá" />
        <div className="flex flex-col gap-4 p-4 lg:p-6">
          <div className="rounded-xl border bg-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead>Khách hàng</TableHead>
                  <TableHead>Đánh giá</TableHead>
                  <TableHead>Nội dung</TableHead>
                  <TableHead>Ngày</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-20" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : reviews.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                      Chưa có đánh giá nào
                    </TableCell>
                  </TableRow>
                ) : reviews.map(r => (
                  <TableRow key={r._id} className="hover:bg-muted/30">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <img src={r.product.images[0]?.url ?? "/placeholder.png"}
                          className="w-9 h-9 rounded object-cover bg-muted" />
                        <p className="text-sm font-medium line-clamp-1 max-w-[160px]">{r.product.name}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7">
                          <AvatarImage src={r.user.avatarUrl} />
                          <AvatarFallback className="text-xs bg-black text-white">
                            {r.user.displayName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <p className="text-sm">{r.user.displayName}</p>
                      </div>
                    </TableCell>
                    <TableCell><Stars rating={r.rating} /></TableCell>
                    <TableCell>
                      <p className="text-sm text-muted-foreground line-clamp-2 max-w-[200px]">
                        {r.comment ?? "—"}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(r.createdAt).toLocaleDateString("vi-VN")}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                          <a href={`/products/${r.product._id}`} target="_blank">
                            <IconEye className="size-3.5" />
                          </a>
                        </Button>
                        <Button variant="ghost" size="icon"
                          className="h-7 w-7 text-rose-500 hover:bg-rose-50"
                          onClick={() => setDeleteId(r._id)}>
                          <IconTrash className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t">
                <p className="text-sm text-muted-foreground">Trang {page}/{totalPages}</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Trước</Button>
                  <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Sau</Button>
                </div>
              </div>
            )}
          </div>
        </div>

        <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Xóa đánh giá?</AlertDialogTitle>
              <AlertDialogDescription>Hành động này không thể hoàn tác.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Hủy</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-rose-500 hover:bg-rose-600">Xóa</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </SidebarInset>
    </SidebarProvider>
  );
}