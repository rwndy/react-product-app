import { Link } from "react-router-dom";
import type { Product } from "@/types";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  onDelete: (id: number) => void;
}

export function ProductCard({ product, onDelete }: ProductCardProps) {
  return (
    <article className="group rounded-xl border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md">
      {product.thumbnail ? (
        <img
          src={product.thumbnail}
          alt={product.title}
          className="mb-4 h-40 w-full rounded-lg object-cover"
        />
      ) : (
        <div className="mb-4 flex h-40 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
          <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0 0 22.5 18.75V5.25A2.25 2.25 0 0 0 20.25 3H3.75A2.25 2.25 0 0 0 1.5 5.25v13.5A2.25 2.25 0 0 0 3.75 21Z" />
          </svg>
        </div>
      )}

      <Link to={`/products/${product.id}`} className="block">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-gray-900">{product.title}</h3>
          {product.brand && (
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
              {product.brand}
            </span>
          )}
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-gray-500">
          {product.description}
        </p>
        <div className="mt-2 flex items-center justify-between">
          <p className="text-lg font-bold text-primary-600">
            {formatCurrency(product.price)}
          </p>
          <span className="text-xs text-gray-400">{product.availabilityStatus}</span>
        </div>
      </Link>

      <div className="mt-4 flex gap-2">
        <Link to={`/products/${product.id}/edit`}>
          <Button variant="secondary" size="sm">
            Edit
          </Button>
        </Link>
        <Button
          variant="danger"
          size="sm"
          onClick={() => onDelete(product.id)}
        >
          Delete
        </Button>
      </div>
    </article>
  );
}
