import { Moon, Sun } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/icon/logo";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";

export function Header() {
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background">
      <div className="container mx-auto flex h-20 max-w-300 items-center justify-between px-4">
        <Link
          to="/"
          aria-label="Ir para a página inicial"
          title="Ir para a página inicial"
          className="flex items-center gap-2 rounded-lg outline-none transition-opacity hover:cursor-pointer hover:opacity-80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:focus-visible:ring-ring"
        >
          <Logo className="h-8 text-blue-base dark:text-white" />
        </Link>

        <Button
          onClick={toggleTheme}
          aria-label="Alternar tema"
          title={`Mudar para modo ${theme === "light" ? "escuro" : "claro"} (tecla D)`}
          variant="ghost"
          size="icon"
        >
          {theme === "light" ? (
            <Moon size={20} weight="bold" aria-hidden="true" />
          ) : (
            <Sun size={20} weight="bold" aria-hidden="true" />
          )}
        </Button>
      </div>
    </header>
  );
}
