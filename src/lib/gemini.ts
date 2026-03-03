import { GoogleGenAI } from "@google/genai";

let _client: GoogleGenAI | null = null;

export function getGeminiClient(apiKey?: string): GoogleGenAI {
    const key = apiKey || process.env.GEMINI_API_KEY;
    if (!key) throw new Error("未配置 GEMINI_API_KEY");
    if (!_client || apiKey) {
        _client = new GoogleGenAI({ apiKey: key });
    }
    return _client;
}

/** 从 localStorage 读取用户自定义 Key（客户端工具函数） */
export function getUserApiKey(): string {
    if (typeof window === "undefined") return "";
    return localStorage.getItem("gemini_api_key") || "";
}
