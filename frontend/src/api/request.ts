import axios, { AxiosError } from "axios";
import type { ApiResponse } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export const request = axios.create({
  baseURL: API_BASE_URL,
  timeout: 180000
});

export function friendlyApiError(error: unknown): string {
  const message = error instanceof Error ? error.message : "请求失败，请稍后重试";
  if (message.includes("Dify API Key 未配置")) {
    return "Dify Workflow API Key 未配置，请检查后端 .env 配置。";
  }
  if (message.includes("Dify 调用失败") || message.includes("Dify 返回格式异常")) {
    return `${message} 请检查 Dify 服务地址、Workflow API Key、输入输出字段是否正确。`;
  }
  if (message.toLowerCase().includes("timeout") || message.includes("180000")) {
    return "请求耗时较长或已超时，Dify Workflow 可能仍在执行，请稍后重试或查看后端日志。";
  }
  if (message === "Network Error") {
    return "无法连接后端服务，请确认 FastAPI 已启动并监听 http://127.0.0.1:8000。";
  }
  return message;
}

request.interceptors.response.use(
  (response) => {
    const body = response.data as ApiResponse<unknown>;
    if (body && typeof body === "object" && "code" in body) {
      if (body.code !== 200) {
        throw new Error(body.message || "请求失败");
      }
      return body.data;
    }
    return response.data;
  },
  (error: AxiosError<ApiResponse<unknown>>) => {
    if (error.response?.data?.message) {
      return Promise.reject(new Error(error.response.data.message));
    }
    if (error.code === "ECONNABORTED") {
      return Promise.reject(new Error("timeout"));
    }
    return Promise.reject(new Error(error.message || "网络请求失败"));
  }
);
