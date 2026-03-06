import { useEffect } from "react";
import { Providers } from "./providers";
import { AppRoutes } from "./routes";
import { useAuthStore } from "@/stores/auth-store";
import { Spinner } from "@/components/ui/spinner";

function AppShell() {
  const hydrate = useAuthStore((s) => s.hydrate);
  const isHydrating = useAuthStore((s) => s.isHydrating);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  if (isHydrating) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return <AppRoutes />;
}

export default function App() {
  return (
    <Providers>
      <AppShell />
    </Providers>
  );
}
