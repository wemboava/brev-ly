import { Link } from "@phosphor-icons/react";

export function EmptyList() {
  return (
    <div className="flex min-h-50 flex-col items-center justify-center gap-4 text-center">
      <Link size={32} className="text-muted-foreground" aria-hidden="true" />
      <p className="text-xs text-muted-foreground">
        NENHUM LINK CADASTRADO AINDA
      </p>
    </div>
  );
}
