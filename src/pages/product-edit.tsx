import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useProductStore } from "@/stores/product-store";
import { ProductForm } from "@/components/product-form";
import { Spinner } from "@/components/ui/spinner";
import type { CreateProductInput } from "@/types";

export function ProductEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const numericId = Number(id);

  const products = useProductStore((s) => s.products);
  const updateProduct = useProductStore((s) => s.updateProduct);
  const fetchProducts = useProductStore((s) => s.fetchProducts);

  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => {
    if (products.length === 0) {
      fetchProducts();
    }
  }, [products.length, fetchProducts]);

  const product = products.find((p) => p.id === numericId);

  if (isNaN(numericId)) {
    return (
      <div className="text-center">
        <h2 className="text-lg font-semibold text-gray-900">Invalid product ID</h2>
      </div>
    );
  }

  if (products.length === 0) {
    return <Spinner size="lg" />;
  }

  if (!product) {
    return (
      <div className="text-center">
        <h2 className="text-lg font-semibold text-gray-900">
          Product not found
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          The product you're looking for doesn't exist or was deleted.
        </p>
      </div>
    );
  }

  async function handleUpdate(data: CreateProductInput) {
    setIsSubmitting(true);
    try {
      await updateProduct(numericId, data);
      navigate("/products");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
      <p className="mt-1 text-sm text-gray-500">
        Update the details for "{product.title}".
      </p>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
        <ProductForm
          initialData={product}
          onSubmit={handleUpdate}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
}
