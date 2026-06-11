import { request } from "./request";
import type { DifyStatus } from "../types";

export const difyApi = {
  status() {
    return request.get<unknown, DifyStatus>("/api/dify/status");
  }
};
