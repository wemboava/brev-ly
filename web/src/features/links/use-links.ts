import { listLinks } from "@/http/links";
import { useInfiniteQuery } from "@tanstack/react-query";

const PAGE_SIZE = 10;

export function useLinks() {
  const query = useInfiniteQuery({
    queryKey: ["links"],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      listLinks({ page: pageParam, pageSize: PAGE_SIZE }),
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.reduce(
        (total, page) => total + page.links.length,
        0
      );

      if (loadedCount >= lastPage.total || lastPage.links.length === 0) {
        return undefined;
      }

      return lastPage.page + 1;
    },
  });

  const links = query.data?.pages.flatMap((page) => page.links) ?? [];

  return {
    links,
    isLoading: query.isLoading,
    isError: query.isError,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
    error:
      query.error instanceof Error
        ? query.error.message
        : query.error
          ? "Não foi possível carregar os links"
          : null,
    reloadLinks: query.refetch,
  };
}
