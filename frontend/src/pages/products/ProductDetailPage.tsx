import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { ShoppingCart, Minus, Plus, Star, ChevronLeft } from "lucide-react";
import { productService } from "@/services/productService";
import { useCartStore } from "@/stores/useCartStore";
import { useAuthStore } from "@/stores/useAuthStore";
import Spinner from "@/components/ui/Spinner";
import type { Product } from "@/types/product";

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const { addItem } = useCartStore();
  const { user } = useAuthStore();

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    productService.getProductBySlug(slug).then(setProduct).finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>;
  if (!product) return <div className="text-center py-32 text-gray-400">Không tìm thấy sản phẩm</div>;

  const sizes = [...new Set(product.variants.map((v) => v.size))];
  const colors = [...new Set(product.variants.map((v) => v.color))];
  const selectedVariant = product.variants.find(
    (v) => v.size === selectedSize && v.color === selectedColor
  );
  const inStock = selectedVariant ? selectedVariant.stock > 0 : true;
  const discount = product.discountPrice
    ? Math.round((1 - product.discountPrice / product.price) * 100)
    : 0;

  const handleAddCart = async () => {
    if (!selectedSize) { alert("Vui lòng chọn size"); return; }
    if (!selectedColor) { alert("Vui lòng chọn màu sắc"); return; }
    if (!user) { alert("Vui lòng đăng nhập để thêm vào giỏ hàng"); return; }
    setAdding(true);
    await addItem(product._id, selectedSize, selectedColor, qty);
    setAdding(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <Link to="/products" className="flex items-center gap-1 text-sm text-gray-400 hover:text-black mb-6">
        <ChevronLeft size={14} /> Quay lại
      </Link>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Images */}
        <div className="space-y-3">
          <div className="aspect-square overflow-hidden rounded-2xl bg-gray-100">
            <img
              src={product.images[activeImg]?.url || "/placeholder.png"}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${activeImg === i ? "border-black" : "border-transparent"}`}
                >
                  <img src={img.url} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-sm text-gray-400 mb-1">{product.category?.name}</p>
          <h1 className="text-2xl font-bold leading-snug">{product.name}</h1>

          <div className="flex items-center gap-3 my-3">
            <span className="text-3xl font-bold">
              {(product.discountPrice || product.price).toLocaleString("vi-VN")}₫
            </span>
            {product.discountPrice && (
              <>
                <span className="text-gray-400 line-through">{product.price.toLocaleString("vi-VN")}₫</span>
                <span className="bg-rose-100 text-rose-600 text-xs font-bold px-2 py-0.5 rounded-full">-{discount}%</span>
              </>
            )}
          </div>

          {product.averageRating > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} size={14} className={i < Math.round(product.averageRating) ? "fill-yellow-400 text-yellow-400" : "text-gray-200"} />
                ))}
              </div>
              <span className="text-sm text-gray-500">{product.averageRating} ({product.reviewCount} đánh giá)</span>
            </div>
          )}

          {product.description && (
            <p className="text-gray-600 text-sm leading-relaxed mb-5">{product.description}</p>
          )}

          {/* Size selector */}
          <div className="mb-4">
            <p className="font-semibold mb-2 text-sm">
              Size {selectedSize && <span className="text-gray-400 font-normal">— {selectedSize}</span>}
            </p>
            <div className="flex gap-2 flex-wrap">
              {sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSize(s)}
                  className={`w-12 h-12 border rounded-xl text-sm font-medium transition-all ${selectedSize === s ? "bg-black text-white border-black" : "border-gray-200 hover:border-black"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Color selector */}
          <div className="mb-5">
            <p className="font-semibold mb-2 text-sm">
              Màu sắc {selectedColor && <span className="text-gray-400 font-normal">— {selectedColor}</span>}
            </p>
            <div className="flex gap-2 flex-wrap">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedColor(c)}
                  className={`px-4 py-2 border rounded-xl text-sm transition-all ${selectedColor === c ? "bg-black text-white border-black" : "border-gray-200 hover:border-black"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Stock warning */}
          {selectedVariant && selectedVariant.stock <= 5 && selectedVariant.stock > 0 && (
            <p className="text-amber-500 text-sm mb-3">⚠️ Chỉ còn {selectedVariant.stock} sản phẩm</p>
          )}
          {selectedVariant && selectedVariant.stock === 0 && (
            <p className="text-rose-500 text-sm mb-3">Hết hàng</p>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-3 mb-6">
            <button onClick={() => setQty(Math.max(1, qty - 1))}
              className="w-10 h-10 border border-gray-200 rounded-xl flex items-center justify-center hover:border-black transition-colors">
              <Minus size={14} />
            </button>
            <span className="w-10 text-center font-medium">{qty}</span>
            <button onClick={() => setQty(Math.min(selectedVariant?.stock || 99, qty + 1))}
              className="w-10 h-10 border border-gray-200 rounded-xl flex items-center justify-center hover:border-black transition-colors">
              <Plus size={14} />
            </button>
          </div>

          <button
            onClick={handleAddCart}
            disabled={adding || !inStock}
            className="w-full flex items-center justify-center gap-2 bg-black text-white py-4 rounded-2xl font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {adding ? <Spinner size="sm" /> : <ShoppingCart size={18} />}
            {adding ? "Đang thêm..." : !inStock ? "Hết hàng" : "Thêm vào giỏ hàng"}
          </button>

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div className="mt-5 flex gap-2 flex-wrap">
              {product.tags.map((tag) => (
                <span key={tag} className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}