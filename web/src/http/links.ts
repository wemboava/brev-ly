import type { Link } from "@/types/link";
import { api } from "./api";

export type ListLinksParams = {
  page?: number;
  pageSize?: number;
};

export type ListLinksResponse = {
  links: Link[];
  total: number;
  page: number;
  pageSize: number;
};

export type CreateLinkPayload = {
  originalUrl: string;
  shortUrl: string;
};

export async function listLinks(
  params: ListLinksParams = {}
): Promise<ListLinksResponse> {
  const { data } = await api.get<ListLinksResponse>("/links", {
    params: {
      page: params.page,
      pageSize: params.pageSize,
    },
  });

  if (!Array.isArray(data.links)) {
    throw new Error("Resposta inválida ao listar links");
  }

  return data;
}

export async function createLink(payload: CreateLinkPayload): Promise<Link> {
  const { data } = await api.post<Link>("/links", payload);
  return data;
}

export async function deleteLink(id: string): Promise<void> {
  await api.delete(`/links/${id}`);
}

export async function resolveSlug(shortUrl: string): Promise<{ originalUrl: string }> {
  const { data } = await api.get<{ originalUrl: string }>(`/links/${shortUrl}`);
  return data;
}

export async function requestCsvExport(): Promise<{ fileKey: string; fileUrl: string }> {
  const { data } = await api.post<{ fileKey: string; fileUrl: string }>("/links/export");
  return data;
}
