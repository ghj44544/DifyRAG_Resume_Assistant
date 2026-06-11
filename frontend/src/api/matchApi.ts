import { request } from "./request";
import type { MatchAnalyzeResult, ResumeJobMatch } from "../types";

export interface MatchAnalyzePayload {
  resume_id: number;
  job_id: number;
  top_k: number;
}

export const matchApi = {
  analyze(payload: MatchAnalyzePayload) {
    return request.post<unknown, MatchAnalyzeResult>("/api/matches/analyze", payload);
  },
  detail(id: number) {
    return request.get<unknown, ResumeJobMatch>(`/api/matches/${id}`);
  }
};
