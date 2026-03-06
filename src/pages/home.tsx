import { Link } from "react-router-dom";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";

export function HomePage() {
  const user = useAuthStore((s) => s.user);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">
        Welcome back, {user?.firstName} {user?.lastName}
      </h1>
      <p className="mt-1 text-sm text-gray-500">
        Here's an overview of your workspace.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {/* Quick action card */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="text-sm font-semibold text-gray-900">Products</h3>
          <p className="mt-1 text-sm text-gray-500">
            Browse and manage your product catalog.
          </p>
          <Link to="/products" className="mt-4 inline-block">
            <Button size="sm">View Products</Button>
          </Link>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="text-sm font-semibold text-gray-900">Add Product</h3>
          <p className="mt-1 text-sm text-gray-500">
            Create a new product in your catalog.
          </p>
          <Link to="/products/new" className="mt-4 inline-block">
            <Button size="sm" variant="secondary">Create New</Button>
          </Link>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="text-sm font-semibold text-gray-900">Profile</h3>
          <p className="mt-1 text-sm text-gray-500">
            Logged in as {user?.email}
          </p>
          <div className="mt-4 flex items-center gap-3">
            {user?.image && (
              <img src={user.image} alt="" className="h-10 w-10 rounded-full" />
            )}
            <div className="text-sm">
              <p className="font-medium text-gray-900">@{user?.username}</p>
              <p className="text-gray-400">{user?.gender}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
