import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import type { Product, CreateProductInput } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface ProductFormProps {
  initialData?: Product;
  onSubmit: (data: CreateProductInput) => Promise<void>;
  isSubmitting: boolean;
}

export function ProductForm({
  initialData,
  onSubmit,
  isSubmitting,
}: ProductFormProps) {
  const navigate = useNavigate();
  const isEditing = Boolean(initialData);

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [price, setPrice] = useState(initialData?.price?.toString() ?? "");
  const [brand, setBrand] = useState(initialData?.brand ?? "");
  const [category, setCategory] = useState(initialData?.category ?? "");
  const [stock, setStock] = useState(initialData?.stock?.toString() ?? "");
  const [tags, setTags] = useState(initialData?.tags?.join(", ") ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(): Record<string, string> {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = "Product title is required";
    if (!description.trim()) errs.description = "Description is required";

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      errs.price = "Price must be a positive number";
    }

    const stockNum = parseInt(stock, 10);
    if (isNaN(stockNum) || stockNum < 0) {
      errs.stock = "Stock must be 0 or a positive number";
    }

    return errs;
  }
  
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      price: parseFloat(price),
      brand: brand.trim(),
      category: category.trim(),
      stock: parseInt(stock, 10),
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <Input
        label="Product Title"
        placeholder="e.g. Essence Mascara Lash Princess"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={errors.title}
        required
      />

      <Textarea
        label="Description"
        placeholder="Describe the product..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        error={errors.description}
        required
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Price (USD)"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          error={errors.price}
          required
        />

        <Input
          label="Stock"
          type="number"
          min="0"
          placeholder="0"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          error={errors.stock}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Brand"
          placeholder="e.g. Essence"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
        />

        <Input
          label="Category"
          placeholder="e.g. beauty"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
      </div>

      <Input
        label="Tags (comma separated)"
        placeholder="e.g. beauty, mascara"
        value={tags}
        onChange={(e) => setTags(e.target.value)}
      />

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button type="submit" isLoading={isSubmitting}>
          {isEditing ? "Update Product" : "Create Product"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => navigate("/products")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
