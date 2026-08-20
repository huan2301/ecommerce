import { useEffect, useState } from "react";
import { IconPlus, IconEdit, IconTrash } from "@tabler/icons-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/dashboard/site-header";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import api from "@/lib/axios";
import type { Category } from "@/types/product";

interface CatForm { name: string; slug: string; description: string; }
const empty: CatForm = { name: "", slug: "", description: "" };

const toSlug = (str: string) =>
  str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d").replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-").trim();

export default function DashboardCategories() {
  const [cats, setCats]         = useState<Category[]>([]);
  const [loading, setLoading]   = useState(true);
  const [open, setOpen]         = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editCat, setEditCat]   = useState<Category | null>(null);
  const [form, setForm]         = useState<CatForm>(empty);
  const [saving, setSaving]     = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/categories");
      setCats(data);
    } catch { toast.error("Lỗi tải danh mục"); }
    finally  { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const openCreate = () => { setEditCat(null); setForm(empty); setOpen(true); };
  const openEdit = (c: Category) => {
    setEditCat(c);
    setForm({ name: c.name, slug: c.slug, description: c.description ?? "" });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.name) { toast.error("Vui lòng nhập tên danh mục"); return; }
    setSaving(true);
    try {
      if (editCat) {
        await api.put(`/categories/${editCat._id}`, form);
        toast.success("Đã cập nhật danh mục");
      } else {
        await api.post("/categories", form);
        toast.success("Đã thêm danh mục");
      }
      setOpen(false);
      fetch();
    } catch (e: any) {
      toast.error(e.response?.data?.message ?? "Lỗi");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/categories/${deleteId}`);
      toast.success("Đã xóa danh mục");
      setDeleteId(null);
      fetch();
    } catch { toast.error("Không thể xóa — danh mục đang có sản phẩm"); }
  };

  return (
    <SidebarProvider style={{ "--sidebar-width": "calc(var(--spacing) * 72)", "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Quản lý danh mục" />
        <div className="flex flex-col gap-4 p-4 lg:p-6">

          <div className="flex justify-end">
            <Button onClick={openCreate}>
              <IconPlus className="size-4 mr-1" /> Thêm danh mục
            </Button>
          </div>

          <div className="rounded-xl border bg-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Tên danh mục</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Mô tả</TableHead>
                  <TableHead>Ngày tạo</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 5 }).map((_, j) => (
                        <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-20" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : cats.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                      Chưa có danh mục nào
                    </TableCell>
                  </TableRow>
                ) : cats.map(c => (
                  <TableRow key={c._id} className="hover:bg-muted/30">
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{c.slug}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-xs">
                      <p className="line-clamp-1">{c.description ?? "—"}</p>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date((c as any).createdAt).toLocaleDateString("vi-VN")}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(c)}>
                          <IconEdit className="size-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon"
                          className="h-7 w-7 text-rose-500 hover:text-rose-600 hover:bg-rose-50"
                          onClick={() => setDeleteId(c._id)}>
                          <IconTrash className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Dialog */}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editCat ? "Chỉnh sửa danh mục" : "Thêm danh mục"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Tên danh mục *</Label>
                <Input className="mt-1" value={form.name}
                  onChange={e => setForm(f => ({
                    ...f, name: e.target.value,
                    slug: editCat ? f.slug : toSlug(e.target.value),
                  }))} />
              </div>
              <div>
                <Label>Slug *</Label>
                <Input className="mt-1" value={form.slug}
                  onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} />
              </div>
              <div>
                <Label>Mô tả</Label>
                <Textarea className="mt-1" rows={3} value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Hủy</Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? "Đang lưu..." : editCat ? "Cập nhật" : "Thêm"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete confirm */}
        <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Xóa danh mục?</AlertDialogTitle>
              <AlertDialogDescription>Danh mục đang có sản phẩm sẽ không thể xóa.</AlertDialogDescription>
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