import { useAuthStore } from "@/stores/auth-store";

export function Navbar() {
  const user = useAuthStore((s) => s.user);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-6">

      <h2 className="text-sm font-medium text-gray-500">Dashboard</h2>

      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-500">
          {user?.firstName} {user?.lastName}
        </span>
        {user?.image && (
          <img
            src={user.image}
            alt={user.firstName}
            className="h-8 w-8 rounded-full"
          />
        )}
      </div>
    </header>
  );
}
