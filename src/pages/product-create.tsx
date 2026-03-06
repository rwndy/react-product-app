import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProductStore } from "@/stores/product-store";
import { ProductForm } from "@/components/product-form";
import type { CreateProductInput } from "@/types";

export function ProductCreatePage() {
  const navigate = useNavigate();
  const addProduct = useProductStore((s) => s.addProduct);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleCreate(data: CreateProductInput) {
    setIsSubmitting(true);
    try {
      await addProduct(data);
      navigate("/products");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900">Create Product</h1>
      <p className="mt-1 text-sm text-gray-500">
        Add a new product to your catalog.
      </p>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
        <ProductForm onSubmit={handleCreate} isSubmitting={isSubmitting} />
      </div>
    </div>
  );
}
