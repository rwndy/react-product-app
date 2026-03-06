import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useProductStore } from "@/stores/product-store";
import { useDebounce } from "@/hooks/use-debounce";
import { ProductCard } from "@/components/product-card";
import { SearchBar } from "@/components/search-bar";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function ProductListPage() {
  const { products, isLoading, error, fetchProducts, searchProducts, deleteProduct } =
    useProductStore();

  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 400);

  useEffect(() => {
    if (debouncedQuery.trim()) {
      searchProducts(debouncedQuery.trim());
    } else {
      fetchProducts();
    }
  }, [debouncedQuery, fetchProducts, searchProducts]);

  if (isLoading && products.length === 0) {
    return <Spinner size="lg" />;
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your product catalog
          </p>
        </div>
        <Link to="/products/new">
          <Button>Add Product</Button>
        </Link>
      </div>

      <div className="mt-4">
        <SearchBar value={query} onChange={setQuery} />
      </div>

      {error && (
        <div
          className="mt-4 rounded-lg bg-danger-50 px-4 py-3 text-sm text-danger-700"
          role="alert"
        >
          {error}
        </div>
      )}

      {products.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onDelete={deleteProduct}
            />
          ))}
        </div>
      ) : (
        <div className="mt-16 text-center">
          <h3 className="text-sm font-semibold text-gray-900">
            {debouncedQuery ? "No products found" : "No products yet"}
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {debouncedQuery
              ? `No results for "${debouncedQuery}". Try a different search.`
              : "Get started by creating your first product."}
          </p>
          {!debouncedQuery && (
            <div className="mt-6">
              <Link to="/products/new">
                <Button>Add Product</Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
