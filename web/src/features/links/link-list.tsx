import { Check, Copy } from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/http/api";
import { deleteLink } from "@/http/links";
import type { Link } from "@/types/link";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";

interface LinkListProps {
  links: Link[];
}

export function LinkList({ links }: LinkListProps) {
  const queryClient = useQueryClient();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const { mutate: handleDelete } = useMutation({
    mutationFn: (id: string) => deleteLink(id),
    onMutate: (id) => {
      setDeletingId(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["links"] });
      toast.success("Link excluído.");
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Não foi possível excluir o link."));
    },
    onSettled: () => {
      setDeletingId(null);
    },
  });

  const handleCopy = async (link: Link) => {
    const baseUrl = import.meta.env.VITE_FRONTEND_URL ?? window.location.origin;
    const fullUrl = `${baseUrl}/${link.shortUrl}`;

    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedId(link.id);
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1500);
      toast.success("Link copiado para a área de transferência.");
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  };

  const handleOpen = (shortUrl: string) => {
    window.open(`/${shortUrl}`, "_blank", "noopener,noreferrer");
  };

  return (
    <ul className="space-y-3 pt-4" aria-label="Meus links encurtados">
      {links.map((link) => {
        const isCopied = copiedId === link.id;
        const accessLabel =
          link.accessCount === 1 ? "1 acesso" : `${link.accessCount} acessos`;

        return (
          <li
            key={link.id}
            className="flex items-center gap-4 rounded-lg border p-4 transition-colors"
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              <button
                type="button"
                onClick={() => handleOpen(link.shortUrl)}
                aria-label={`Abrir link brev.ly/${link.shortUrl}`}
                title={`Abrir link brev.ly/${link.shortUrl}`}
                className="text-left text-md font-semibold text-primary truncate hover:underline hover:cursor-pointer"
              >
                {`brev.ly/${link.shortUrl}`}
              </button>

              <p className="truncate text-sm text-muted-foreground">
                {link.originalUrl}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2">
              <span className="text-sm text-muted-foreground whitespace-nowrap">
                {accessLabel}
              </span>

              <Button
                variant="secondary"
                size="sm"
                className="h-8 w-8"
                aria-label={`Copiar link brev.ly/${link.shortUrl}`}
                title={`Copiar link brev.ly/${link.shortUrl}`}
                onClick={() => handleCopy(link)}
              >
                {isCopied ? (
                  <Check size={16} className="text-emerald-500" aria-hidden="true" />
                ) : (
                  <Copy size={16} className="text-muted-foreground" aria-hidden="true" />
                )}
              </Button>

              <ConfirmDeleteDialog
                shortUrl={link.shortUrl}
                onConfirm={() => handleDelete(link.id)}
                isPending={deletingId === link.id}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
