import { request } from "./request";
import type { DocType, KnowledgeDocument, KnowledgeSearchResult } from "../types";

export interface KnowledgeTextPayload {
  title: string;
  doc_type: DocType;
  text: string;
}

export interface KnowledgeSearchPayload {
  query: string;
  doc_type?: DocType | "";
  top_k: number;
}

export const knowledgeApi = {
  createText(payload: KnowledgeTextPayload) {
    return request.post<unknown, KnowledgeDocument>("/api/knowledge/text", payload);
  },
  upload(file: File, doc_type: DocType, title?: string) {
    const form = new FormData();
    form.append("file", file);
    form.append("doc_type", doc_type);
    if (title) form.append("title", title);
    return request.post<unknown, KnowledgeDocument>("/api/knowledge/upload", form);
  },
  list(doc_type?: DocType | "") {
    return request.get<unknown, KnowledgeDocument[]>("/api/knowledge", {
      params: doc_type ? { doc_type } : undefined
    });
  },
  detail(id: number) {
    return request.get<unknown, KnowledgeDocument>(`/api/knowledge/${id}`);
  },
  remove(id: number) {
    return request.delete<unknown, null>(`/api/knowledge/${id}`);
  },
  search(payload: KnowledgeSearchPayload) {
    return request.post<unknown, KnowledgeSearchResult[]>("/api/knowledge/search", {
      ...payload,
      doc_type: payload.doc_type || undefined
    });
  }
};
