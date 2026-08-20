import { Link } from "react-router";
import type { Product } from "@/types/product";

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const discount = product.discountPrice
    ? Math.round((1 - product.discountPrice / product.price) * 100)
    : 0;

  return (
    <Link to={`/products/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-gray-100">
        <img
          src={product.images[0]?.url || "/placeholder.png"}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
            -{discount}%
          </span>
        )}
        {product.sold > 50 && (
          <span className="absolute top-2 right-2 bg-black text-white text-xs px-2 py-0.5 rounded-full">
            Hot
          </span>
        )}
      </div>
      <div className="mt-2.5 space-y-1">
        <p className="text-sm font-medium line-clamp-2 text-gray-800 group-hover:text-black">{product.name}</p>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm">
            {(product.discountPrice || product.price).toLocaleString("vi-VN")}₫
          </span>
          {product.discountPrice && (
            <span className="text-gray-400 line-through text-xs">
              {product.price.toLocaleString("vi-VN")}₫
            </span>
          )}
        </div>
        {product.averageRating > 0 && (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <span className="text-yellow-400">★</span>
            <span>{product.averageRating}</span>
            <span className="text-gray-300">({product.reviewCount})</span>
          </div>
        )}
      </div>
    </Link>
  );
}