import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router";
import { SlidersHorizontal, X } from "lucide-react";
import { productService } from "@/services/productService";
import ProductCard from "@/components/product/ProductCard";
import Spinner from "@/components/ui/Spinner";
import type { Product, Category } from "@/types/product";

const SIZES = ["S", "M", "L", "XL", "XXL"];
const SORTS = [
  { label: "Mới nhất", value: "-createdAt" },
  { label: "Bán chạy", value: "-sold" },
  { label: "Giá tăng dần", value: "price" },
  { label: "Giá giảm dần", value: "-price" },
  { label: "Đánh giá cao", value: "-averageRating" },
];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const page = Number(searchParams.get("page") || 1);
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "-createdAt";
  const size = searchParams.get("size") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    next.set("page", "1");
    setSearchParams(next);
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await productService.getProducts({
        page, limit: 12, search, category, sort, size,
        ...(minPrice && { minPrice: Number(minPrice) }),
        ...(maxPrice && { maxPrice: Number(maxPrice) }),
      });
      setProducts(data.products);
      setTotalPages(data.totalPages);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  }, [page, search, category, sort, size, minPrice, maxPrice]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  useEffect(() => {
    productService.getCategories().then(setCategories).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">
            {search ? `Kết quả: "${search}"` : "Tất cả sản phẩm"}
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">{total} sản phẩm</p>
        </div>
        <div className="flex gap-3">
          <select
            value={sort}
            onChange={(e) => updateParam("sort", e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black"
          >
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 text-sm hover:border-black transition-colors"
          >
            <SlidersHorizontal size={14} /> Lọc
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        <aside className={`${filterOpen ? "block" : "hidden"} md:block w-56 shrink-0`}>
          <div className="space-y-6">
            {/* Category */}
            <div>
              <h3 className="font-semibold mb-3 text-sm uppercase tracking-wide text-gray-500">Danh mục</h3>
              <div className="space-y-1">
                <button
                  onClick={() => updateParam("category", "")}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors ${!category ? "bg-black text-white" : "hover:bg-gray-50"}`}
                >
                  Tất cả
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    onClick={() => updateParam("category", cat._id)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors ${category === cat._id ? "bg-black text-white" : "hover:bg-gray-50"}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Size */}
            <div>
              <h3 className="font-semibold mb-3 text-sm uppercase tracking-wide text-gray-500">Size</h3>
              <div className="flex flex-wrap gap-2">
                {SIZES.map((s) => (
                  <button
                    key={s}
                    onClick={() => updateParam("size", size === s ? "" : s)}
                    className={`px-3 py-1 border rounded-lg text-sm transition-all ${size === s ? "bg-black text-white border-black" : "border-gray-200 hover:border-black"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Price */}
            <div>
              <h3 className="font-semibold mb-3 text-sm uppercase tracking-wide text-gray-500">Giá (₫)</h3>
              <div className="space-y-2">
                <input
                  type="number"
                  placeholder="Từ"
                  value={minPrice}
                  onChange={(e) => updateParam("minPrice", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-black"
                />
                <input
                  type="number"
                  placeholder="Đến"
                  value={maxPrice}
                  onChange={(e) => updateParam("maxPrice", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-black"
                />
              </div>
            </div>

            {/* Clear filters */}
            {(category || size || minPrice || maxPrice) && (
              <button
                onClick={() => setSearchParams({ page: "1" })}
                className="flex items-center gap-1 text-sm text-rose-500 hover:text-rose-600"
              >
                <X size={14} /> Xóa bộ lọc
              </button>
            )}
          </div>
        </aside>

        {/* Products grid */}
        <div className="flex-1">
          {loading ? (
            <div className="flex justify-center py-20"><Spinner /></div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 text-gray-400">Không tìm thấy sản phẩm nào</div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {products.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => updateParam("page", String(p))}
                      className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${page === p ? "bg-black text-white" : "border border-gray-200 hover:border-black"}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}