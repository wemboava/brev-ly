import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import type { Link } from "@/types/link";
import { LinkList } from "./link-list";

const sampleLinks: Link[] = [
  {
    id: "1",
    originalUrl: "https://example.com/a",
    shortUrl: "alpha",
    accessCount: 1,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "2",
    originalUrl: "https://example.com/b",
    shortUrl: "beta",
    accessCount: 4,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

function renderList(links = sampleLinks) {
  const queryClient = new QueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <LinkList links={links} />
    </QueryClientProvider>
  );
}

describe("LinkList", () => {
  it("não possui violações de acessibilidade", async () => {
    const { container } = renderList();
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("exibe pluralização correta de acessos e copia o link", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    renderList();

    expect(screen.getByText("1 acesso")).toBeInTheDocument();
    expect(screen.getByText("4 acessos")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Copiar link brev.ly/alpha" }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("/alpha"));
  });
});
