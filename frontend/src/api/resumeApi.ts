import { request } from "./request";
import type { Resume, ResumeJobMatch } from "../types";

export const resumeApi = {
  upload(file: File) {
    const form = new FormData();
    form.append("file", file);
    return request.post<unknown, Resume>("/api/resumes/upload", form);
  },
  list() {
    return request.get<unknown, Resume[]>("/api/resumes");
  },
  detail(id: number) {
    return request.get<unknown, Resume>(`/api/resumes/${id}`);
  },
  remove(id: number) {
    return request.delete<unknown, null>(`/api/resumes/${id}`);
  },
  matches(id: number) {
    return request.get<unknown, ResumeJobMatch[]>(`/api/resumes/${id}/matches`);
  }
};
