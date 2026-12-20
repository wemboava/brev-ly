import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <main className="flex-1 min-h-0 w-full overflow-x-hidden overflow-y-auto bg-background">
      <div className="container mx-auto h-full max-w-300 px-4 py-8">
        {children}
      </div>
      <Toaster richColors position="top-right" />
    </main>
  );
}
