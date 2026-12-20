import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import * as linksHttp from "@/http/links";
import { LinksPanel } from "./links-panel";

function renderPanel() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <LinksPanel />
    </QueryClientProvider>
  );
}

describe("LinksPanel", () => {
  it("exibe estado vazio quando não há links e passa no axe", async () => {
    const spy = vi.spyOn(linksHttp, "listLinks").mockResolvedValueOnce({
      links: [],
      total: 0,
      page: 1,
      pageSize: 10,
    });

    const { container } = renderPanel();
    expect(await screen.findByText("NENHUM LINK CADASTRADO AINDA")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
    spy.mockRestore();
  });

  it("filtra links localmente pelo campo de busca", async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(linksHttp, "listLinks").mockResolvedValueOnce({
      links: [
        {
          id: "1",
          originalUrl: "https://google.com",
          shortUrl: "google",
          accessCount: 0,
          createdAt: "2026-01-01T00:00:00.000Z",
        },
        {
          id: "2",
          originalUrl: "https://github.com",
          shortUrl: "gh",
          accessCount: 5,
          createdAt: "2026-01-01T00:00:00.000Z",
        },
      ],
      total: 2,
      page: 1,
      pageSize: 10,
    });

    renderPanel();
    expect(await screen.findByText("brev.ly/google")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Buscar links"), "gh");
    expect(screen.queryByText("brev.ly/google")).not.toBeInTheDocument();
    expect(screen.getByText("brev.ly/gh")).toBeInTheDocument();

    spy.mockRestore();
  });
});
