import { useEffect, useState, useRef } from "react";
import { Link } from "react-router";
import {
  IconPlus, IconEdit, IconTrash, IconEye,
  IconSearch, IconUpload, IconX
} from "@tabler/icons-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/dashboard/site-header";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import api from "@/lib/axios";
import type { Product, Category } from "@/types/product";

const SIZES  = ["S", "M", "L", "XL", "XXL"];
const COLORS = ["Đen", "Trắng", "Đỏ", "Xanh dương", "Xanh lá", "Vàng", "Hồng", "Xám"];

interface ProductForm {
  name: string;
  description: string;
  price: string;
  discountPrice: string;
  category: string;
  tags: string;
  variants: { size: string; color: string; stock: string }[];
}

const emptyForm: ProductForm = {
  name: "", description: "", price: "",
  discountPrice: "", category: "", tags: "",
  variants: [{ size: "M", color: "Đen", stock: "10" }],
};

export default function DashboardProducts() {
  const [products, setProducts]     = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState("");
  const [page, setPage]             = useState(1);
  const [total, setTotal]           = useState(0);
  const [catFilter, setCatFilter]   = useState("all");

  // Dialog states
  const [dialogOpen, setDialogOpen]   = useState(false);
  const [deleteId, setDeleteId]       = useState<string | null>(null);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [form, setForm]               = useState<ProductForm>(emptyForm);
  const [images, setImages]           = useState<File[]>([]);
  const [previews, setPreviews]       = useState<string[]>([]);
  const [saving, setSaving]           = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const limit = 10;

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = { page, limit };
      if (search)               params.search   = search;
      if (catFilter !== "all")  params.category = catFilter;
      const { data } = await api.get("/products", { params });
      setProducts(data.products);
      setTotal(data.total);
    } catch { toast.error("Không thể tải sản phẩm"); }
    finally  { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, [page, catFilter]);
  useEffect(() => {
    api.get("/categories").then(({ data }) => setCategories(data)).catch(() => {});
  }, []);

  const openCreate = () => {
    setEditProduct(null);
    setForm(emptyForm);
    setImages([]); setPreviews([]);
    setDialogOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditProduct(p);
    setForm({
      name:          p.name,
      description:   p.description ?? "",
      price:         String(p.price),
      discountPrice: String(p.discountPrice ?? ""),
      category:      p.category._id,
      tags:          (p.tags ?? []).join(", "),
      variants:      p.variants.map(v => ({
        size: v.size, color: v.color, stock: String(v.stock)
      })),
    });
    setPreviews(p.images.map(i => i.url));
    setImages([]);
    setDialogOpen(true);
  };

  const handleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    setImages(files);
    setPreviews(files.map(f => URL.createObjectURL(f)));
  };

  const addVariant = () =>
    setForm(f => ({ ...f, variants: [...f.variants, { size: "M", color: "Đen", stock: "10" }] }));

  const removeVariant = (i: number) =>
    setForm(f => ({ ...f, variants: f.variants.filter((_, idx) => idx !== i) }));

  const updateVariant = (i: number, key: string, val: string) =>
    setForm(f => ({
      ...f,
      variants: f.variants.map((v, idx) => idx === i ? { ...v, [key]: val } : v),
    }));

  const handleSave = async () => {
    if (!form.name || !form.price || !form.category) {
      toast.error("Vui lòng điền đầy đủ thông tin bắt buộc"); return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name",         form.name);
      fd.append("description",  form.description);
      fd.append("price",        form.price);
      fd.append("discountPrice",form.discountPrice);
      fd.append("category",     form.category);
      fd.append("tags",         form.tags);
      fd.append("variants",     JSON.stringify(
        form.variants.map(v => ({ ...v, stock: Number(v.stock) }))
      ));
      images.forEach(img => fd.append("images", img));

      if (editProduct) {
        await api.put(`/products/${editProduct._id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Đã cập nhật sản phẩm");
      } else {
        await api.post("/products", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Đã thêm sản phẩm");
      }
      setDialogOpen(false);
      fetchProducts();
    } catch (e: any) {
      toast.error(e.response?.data?.message ?? "Có lỗi xảy ra");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/products/${deleteId}`);
      toast.success("Đã xóa sản phẩm");
      setDeleteId(null);
      fetchProducts();
    } catch { toast.error("Không thể xóa sản phẩm"); }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <SidebarProvider style={{ "--sidebar-width": "calc(var(--spacing) * 72)", "--header-height": "calc(var(--spacing) * 12)" } as React.CSSProperties}>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader title="Quản lý sản phẩm" />
        <div className="flex flex-col gap-4 p-4 lg:p-6">

          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="flex gap-2 flex-1">
              <div className="relative flex-1 max-w-sm">
                <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="Tìm sản phẩm..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && fetchProducts()}
                  className="pl-9"
                />
              </div>
              <Select value={catFilter} onValueChange={v => { setCatFilter(v); setPage(1); }}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Danh mục" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  {categories.map(c => <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={openCreate} className="shrink-0">
              <IconPlus className="size-4 mr-1" /> Thêm sản phẩm
            </Button>
          </div>

          {/* Table */}
          <div className="rounded-xl border bg-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead>Danh mục</TableHead>
                  <TableHead className="text-right">Giá</TableHead>
                  <TableHead className="text-right">Tồn kho</TableHead>
                  <TableHead className="text-right">Đã bán</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 7 }).map((_, j) => (
                        <TableCell key={j}><div className="h-4 bg-muted animate-pulse rounded w-20" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                      Không có sản phẩm nào
                    </TableCell>
                  </TableRow>
                ) : products.map(p => {
                  const stock = p.variants.reduce((s, v) => s + v.stock, 0);
                  return (
                    <TableRow key={p._id} className="hover:bg-muted/30">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <img
                            src={p.images[0]?.url ?? "/placeholder.png"}
                            className="w-10 h-10 rounded-lg object-cover bg-muted shrink-0"
                          />
                          <div>
                            <p className="font-medium text-sm line-clamp-1">{p.name}</p>
                            <p className="text-xs text-muted-foreground">{p.slug}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{p.category?.name}</TableCell>
                      <TableCell className="text-right text-sm">
                        <div>
                          <p className="font-semibold">{(p.discountPrice ?? p.price).toLocaleString("vi-VN")}₫</p>
                          {p.discountPrice && (
                            <p className="text-xs text-muted-foreground line-through">{p.price.toLocaleString("vi-VN")}₫</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={stock > 5 ? "outline" : stock > 0 ? "secondary" : "destructive"}>
                          {stock}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-sm">{p.sold}</TableCell>
                      <TableCell>
                        <Badge variant={p.isActive ? "default" : "secondary"}>
                          {p.isActive ? "Đang bán" : "Ẩn"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                            <Link to={`/products/${p.slug}`} target="_blank"><IconEye className="size-3.5" /></Link>
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(p)}>
                            <IconEdit className="size-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon"
                            className="h-7 w-7 text-rose-500 hover:text-rose-600 hover:bg-rose-50"
                            onClick={() => setDeleteId(p._id)}>
                            <IconTrash className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 border-t">
                <p className="text-sm text-muted-foreground">Trang {page}/{totalPages} — {total} sản phẩm</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Trước</Button>
                  <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Sau</Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Create/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editProduct ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}</DialogTitle>
            </DialogHeader>

            <div className="grid grid-cols-2 gap-4">
              {/* Name */}
              <div className="col-span-2">
                <Label>Tên sản phẩm *</Label>
                <Input className="mt-1" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>

              {/* Price */}
              <div>
                <Label>Giá gốc (₫) *</Label>
                <Input className="mt-1" type="number" value={form.price}
                  onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
              </div>
              <div>
                <Label>Giá khuyến mãi (₫)</Label>
                <Input className="mt-1" type="number" value={form.discountPrice}
                  onChange={e => setForm(f => ({ ...f, discountPrice: e.target.value }))} />
              </div>

              {/* Category */}
              <div>
                <Label>Danh mục *</Label>
                <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Chọn danh mục" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(c => <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              {/* Tags */}
              <div>
                <Label>Tags (phân cách bằng dấu phẩy)</Label>
                <Input className="mt-1" value={form.tags}
                  placeholder="áo, cotton, casual"
                  onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} />
              </div>

              {/* Description */}
              <div className="col-span-2">
                <Label>Mô tả</Label>
                <Textarea className="mt-1" rows={3} value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>

              {/* Images */}
              <div className="col-span-2">
                <Label>Hình ảnh</Label>
                <div
                  className="mt-1 border-2 border-dashed rounded-xl p-4 text-center cursor-pointer hover:border-black transition-colors"
                  onClick={() => fileRef.current?.click()}
                >
                  <IconUpload className="size-6 mx-auto text-muted-foreground mb-1" />
                  <p className="text-sm text-muted-foreground">Click để chọn ảnh (tối đa 5)</p>
                  <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={handleImages} />
                </div>
                {previews.length > 0 && (
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {previews.map((src, i) => (
                      <img key={i} src={src} className="w-16 h-16 object-cover rounded-lg border" />
                    ))}
                  </div>
                )}
              </div>

              {/* Variants */}
              <div className="col-span-2">
                <div className="flex items-center justify-between mb-2">
                  <Label>Biến thể (size / màu / tồn kho)</Label>
                  <Button variant="outline" size="sm" onClick={addVariant}>
                    <IconPlus className="size-3 mr-1" /> Thêm
                  </Button>
                </div>
                <div className="space-y-2">
                  {form.variants.map((v, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <Select value={v.size} onValueChange={val => updateVariant(i, "size", val)}>
                        <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                        <SelectContent>{SIZES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                      </Select>
                      <Select value={v.color} onValueChange={val => updateVariant(i, "color", val)}>
                        <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                        <SelectContent>{COLORS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                      </Select>
                      <Input
                        type="number" placeholder="Tồn kho" value={v.stock}
                        onChange={e => updateVariant(i, "stock", e.target.value)}
                        className="w-24"
                      />
                      <Button variant="ghost" size="icon" className="text-rose-500 hover:bg-rose-50"
                        onClick={() => removeVariant(i)}>
                        <IconX className="size-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter className="mt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Hủy</Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? "Đang lưu..." : editProduct ? "Cập nhật" : "Thêm sản phẩm"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirm */}
        <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Xóa sản phẩm?</AlertDialogTitle>
              <AlertDialogDescription>Hành động này không thể hoàn tác.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Hủy</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-rose-500 hover:bg-rose-600">
                Xóa
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </SidebarInset>
    </SidebarProvider>
  );
}