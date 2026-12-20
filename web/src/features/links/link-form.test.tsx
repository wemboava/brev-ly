import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import * as linksHttp from "@/http/links";
import { LinkForm } from "./link-form";

function renderForm() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <LinkForm />
    </QueryClientProvider>
  );
}

describe("LinkForm", () => {
  it("não possui violações de acessibilidade", async () => {
    const { container } = renderForm();
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("valida campos obrigatórios e formato da URL", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Salvar link" }));

    expect(
      await screen.findByText(/Informe uma URL válida/i)
    ).toBeInTheDocument();
  });

  it("gera código aleatório e envia o formulário corretamente", async () => {
    const user = userEvent.setup();
    const createSpy = vi.spyOn(linksHttp, "createLink").mockResolvedValueOnce({
      id: "1",
      originalUrl: "https://example.com",
      shortUrl: "abc123",
      accessCount: 0,
      createdAt: "2026-01-01T00:00:00.000Z",
    });

    renderForm();

    await user.type(screen.getByLabelText("LINK ORIGINAL"), "https://example.com");
    await user.click(screen.getByRole("button", { name: "Gerar código aleatório" }));

    const slugInput = screen.getByLabelText("LINK ENCURTADO") as HTMLInputElement;
    expect(slugInput.value).toMatch(/^[a-z0-9]{6}$/);

    await user.click(screen.getByRole("button", { name: "Salvar link" }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith({
        originalUrl: "https://example.com",
        shortUrl: expect.stringMatching(/^[a-z0-9]{6}$/),
      });
    });

    createSpy.mockRestore();
  });
});
