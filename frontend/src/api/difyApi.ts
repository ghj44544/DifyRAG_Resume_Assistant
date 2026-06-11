import { request } from "./request";
import type { DifyStatus, DifyWorkflowTestPayload, DifyWorkflowTestResult } from "../types";

export const difyApi = {
  status() {
    return request.get<unknown, DifyStatus>("/api/dify/status");
  },
  test(payload: DifyWorkflowTestPayload) {
    return request.post<unknown, DifyWorkflowTestResult>("/api/dify/test", payload);
  }
};
