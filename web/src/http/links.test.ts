import { describe, expect, it, vi } from "vitest";
import { api } from "./api";
import { createLink, listLinks } from "./links";

describe("http/links", () => {
  it("listLinks envia paginação e retorna os dados", async () => {
    const spy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: {
        links: [
          {
            id: "1",
            originalUrl: "https://example.com",
            shortUrl: "ex",
            accessCount: 2,
            createdAt: "2026-01-01T00:00:00.000Z",
          },
        ],
        total: 1,
        page: 1,
        pageSize: 10,
      },
    });

    const result = await listLinks({ page: 1, pageSize: 10 });

    expect(spy).toHaveBeenCalledWith("/links", {
      params: { page: 1, pageSize: 10 },
    });
    expect(result.links).toHaveLength(1);
    spy.mockRestore();
  });

  it("createLink envia payload para POST /links", async () => {
    const spy = vi.spyOn(api, "post").mockResolvedValueOnce({
      data: {
        id: "1",
        originalUrl: "https://example.com",
        shortUrl: "meu-link",
        accessCount: 0,
        createdAt: "2026-01-01T00:00:00.000Z",
      },
    });

    const created = await createLink({
      originalUrl: "https://example.com",
      shortUrl: "meu-link",
    });

    expect(spy).toHaveBeenCalledWith("/links", {
      originalUrl: "https://example.com",
      shortUrl: "meu-link",
    });
    expect(created.shortUrl).toBe("meu-link");
    spy.mockRestore();
  });
});
