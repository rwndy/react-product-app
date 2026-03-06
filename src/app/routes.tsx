import { Routes, Route, Navigate } from "react-router-dom";
import { AuthLayout } from "@/components/layouts/auth-layout";
import { AppLayout } from "@/components/layouts/app-layout";
import { LoginPage } from "@/pages/login";
import { HomePage } from "@/pages/home";
import { ProductListPage } from "@/pages/product-list";
import { ProductCreatePage } from "@/pages/product-create";
import { ProductEditPage } from "@/pages/product-edit";
import { ProductDetailPage } from "@/pages/product-detail";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/products/new" element={<ProductCreatePage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/products/:id/edit" element={<ProductEditPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
