import { request } from "./request";
import type { JobDescription, ResumeJobMatch } from "../types";

export interface JobCreatePayload {
  title: string;
  company?: string;
  jd_text: string;
}

export const jobApi = {
  create(payload: JobCreatePayload) {
    return request.post<unknown, JobDescription>("/api/jobs", payload);
  },
  list() {
    return request.get<unknown, JobDescription[]>("/api/jobs");
  },
  detail(id: number) {
    return request.get<unknown, JobDescription>(`/api/jobs/${id}`);
  },
  remove(id: number) {
    return request.delete<unknown, null>(`/api/jobs/${id}`);
  },
  matches(id: number) {
    return request.get<unknown, ResumeJobMatch[]>(`/api/jobs/${id}/matches`);
  }
};
