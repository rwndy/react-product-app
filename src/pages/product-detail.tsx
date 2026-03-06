import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { Product } from "@/types";
import { productApi } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const numericId = Number(id);
  const isValidId = !isNaN(numericId);

  const [fetchedId, setFetchedId] = useState<number | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isValidId) return;

    let cancelled = false;

    productApi
      .getById(numericId)
      .then((data) => {
        if (!cancelled) {
          setProduct(data);
          setError(null);
          setFetchedId(numericId);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setProduct(null);
          setError(err instanceof Error ? err.message : "Failed to load product");
          setFetchedId(numericId);
        }
      });

    return () => { cancelled = true; };
  }, [numericId, isValidId]);

  const isLoading = isValidId && fetchedId !== numericId;

  if (isLoading) return <Spinner size="lg" />;

  if (!isValidId || error || !product) {
    return (
      <div className="text-center">
        <h2 className="text-lg font-semibold text-gray-900">
          {!isValidId ? "Invalid product ID" : error ?? "Product not found"}
        </h2>
        <Button variant="secondary" className="mt-4" onClick={() => navigate("/products")}>
          Back to Products
        </Button>
      </div>
    );
  }

  const discountedPrice = product.price * (1 - product.discountPercentage / 100);

  return (
    <div className="mx-auto max-w-4xl">
      <Button variant="ghost" size="sm" onClick={() => navigate("/products")}>
        &larr; Back to Products
      </Button>

      <div className="mt-4 grid grid-cols-1 gap-8 md:grid-cols-2">

        <div>
          <img
            src={product.thumbnail}
            alt={product.title}
            className="w-full rounded-xl border border-gray-200 object-cover"
          />
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {product.images.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={`${product.title} ${i + 1}`}
                  className="h-20 w-20 shrink-0 rounded-lg border border-gray-200 object-cover"
                />
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700">
              {product.category}
            </span>
            {product.brand && (
              <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-500">
                {product.brand}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-bold text-gray-900">{product.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">{product.description}</p>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl font-bold text-primary-600">
              {formatCurrency(discountedPrice)}
            </span>
            {product.discountPercentage > 0 && (
              <>
                <span className="text-sm text-gray-400 line-through">
                  {formatCurrency(product.price)}
                </span>
                <span className="rounded bg-danger-50 px-1.5 py-0.5 text-xs font-medium text-danger-700">
                  -{product.discountPercentage}%
                </span>
              </>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <div className="flex">
              {Array.from({ length: 5 }, (_, i) => (
                <svg
                  key={i}
                  className={`h-4 w-4 ${i < Math.round(product.rating) ? "text-yellow-400" : "text-gray-200"}`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-sm text-gray-500">
              {product.rating} ({product.reviews.length} reviews)
            </span>
          </div>

          <dl className="mt-6 space-y-2 text-sm">
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <dt className="text-gray-500">Stock</dt>
              <dd className="font-medium text-gray-900">{product.stock} ({product.availabilityStatus})</dd>
            </div>
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <dt className="text-gray-500">SKU</dt>
              <dd className="font-medium text-gray-900">{product.sku}</dd>
            </div>
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <dt className="text-gray-500">Weight</dt>
              <dd className="font-medium text-gray-900">{product.weight}g</dd>
            </div>
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <dt className="text-gray-500">Dimensions</dt>
              <dd className="font-medium text-gray-900">
                {product.dimensions.width} × {product.dimensions.height} × {product.dimensions.depth} cm
              </dd>
            </div>
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <dt className="text-gray-500">Warranty</dt>
              <dd className="font-medium text-gray-900">{product.warrantyInformation}</dd>
            </div>
            <div className="flex justify-between border-b border-gray-100 pb-2">
              <dt className="text-gray-500">Shipping</dt>
              <dd className="font-medium text-gray-900">{product.shippingInformation}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Return Policy</dt>
              <dd className="font-medium text-gray-900">{product.returnPolicy}</dd>
            </div>
          </dl>

          {product.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {product.reviews.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-bold text-gray-900">
            Reviews ({product.reviews.length})
          </h2>
          <div className="mt-4 space-y-4">
            {product.reviews.map((review, i) => (
              <div key={i} className="rounded-lg border border-gray-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">
                    {review.reviewerName}
                  </span>
                  <div className="flex">
                    {Array.from({ length: 5 }, (_, j) => (
                      <svg
                        key={j}
                        className={`h-3.5 w-3.5 ${j < review.rating ? "text-yellow-400" : "text-gray-200"}`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                        aria-hidden="true"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
                <p className="mt-1 text-sm text-gray-600">{review.comment}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {new Date(review.date).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
