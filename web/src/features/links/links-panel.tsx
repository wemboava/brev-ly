import { Download, MagnifyingGlass } from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { EmptyList } from "@/components/empty-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/loading-state";
import { getApiErrorMessage } from "@/http/api";
import { requestCsvExport } from "@/http/links";
import { LINKS_CHANNEL_NAME, type LinksChannelMessage } from "@/lib/links-channel";
import { LinkList } from "./link-list";
import { useLinks } from "./use-links";

interface LinksPanelProps {
  minHeight?: number;
}

export function LinksPanel({ minHeight }: LinksPanelProps) {
  const queryClient = useQueryClient();
  const { links, isLoading, error, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useLinks();
  const [searchTerm, setSearchTerm] = useState("");
  const loadMoreTriggerRef = useRef<HTMLDivElement | null>(null);

  const hasLinks = links.length > 0;

  const filteredLinks = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return links;

    return links.filter(
      (link) =>
        link.shortUrl.toLowerCase().includes(query) ||
        link.originalUrl.toLowerCase().includes(query)
    );
  }, [links, searchTerm]);

  useEffect(() => {
    const channel = new BroadcastChannel(LINKS_CHANNEL_NAME);

    channel.onmessage = (event: MessageEvent<LinksChannelMessage>) => {
      if (event.data.type === "link-accessed") {
        queryClient.invalidateQueries({ queryKey: ["links"] });
      }
    };

    return () => channel.close();
  }, [queryClient]);

  useEffect(() => {
    const trigger = loadMoreTriggerRef.current;
    if (!trigger || !hasNextPage || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry?.isIntersecting && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "120px" }
    );

    observer.observe(trigger);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const { mutate: exportCsv, isPending: isExporting } = useMutation({
    mutationFn: requestCsvExport,
    onSuccess: ({ fileUrl }) => {
      const anchor = document.createElement("a");
      anchor.href = fileUrl;
      anchor.download = "links.csv";
      anchor.rel = "noopener noreferrer";
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      toast.success("CSV exportado com sucesso.");
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, "Falha ao exportar CSV."));
    },
  });

  return (
    <Card
      className="flex h-[calc(100vh-14rem)] w-full flex-col overflow-hidden"
      style={minHeight ? { minHeight: `${minHeight}px` } : undefined}
    >
      <CardHeader className="flex shrink-0 flex-row flex-wrap items-center justify-between gap-3 border-b">
        <CardTitle>Meus links</CardTitle>

        <div className="flex items-center gap-2">
          {hasLinks && (
            <div className="relative w-44 sm:w-52">
              <MagnifyingGlass
                size={14}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar link..."
                aria-label="Buscar links"
                className="h-8 pl-8 text-xs"
              />
            </div>
          )}

          <Button
            variant="secondary"
            size="sm"
            disabled={!hasLinks || isExporting}
            onClick={() => exportCsv()}
          >
            <Download size={16} className="mr-1" aria-hidden="true" />
            {isExporting ? "Exportando..." : "Baixar CSV"}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="min-h-0 flex-1 overflow-y-auto">
        {isLoading ? (
          <LoadingState />
        ) : error ? (
          <p className="py-4 text-center text-sm text-destructive">{error}</p>
        ) : !hasLinks ? (
          <EmptyList />
        ) : filteredLinks.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Nenhum link encontrado para &ldquo;{searchTerm}&rdquo;.
          </p>
        ) : (
          <>
            <LinkList links={filteredLinks} />
            {isFetchingNextPage && (
              <LoadingState message="Carregando mais links..." />
            )}
            <div ref={loadMoreTriggerRef} className="h-1" aria-hidden="true" />
          </>
        )}
      </CardContent>
    </Card>
  );
}
