import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/gemini";
import { z } from "zod";

const Schema = z.object({
    imageBase64: z.string(),       // Scene image (base64)
    imageMimeType: z.string().default("image/jpeg"),
    prompt: z.string(),            // Scene imagePrompt from analysis
    sceneLabel: z.string().optional(),
    aspectRatio: z.enum(["9:16", "16:9", "1:1"]).default("9:16"),
    apiKey: z.string().optional(),
});

// Veo model config
const VEO_MODEL = "veo-3.0-generate-preview"; // Latest Veo 3
const VEO_FALLBACK = "veo-2.0-generate-001";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { imageBase64, imageMimeType, prompt, sceneLabel, aspectRatio, apiKey } = Schema.parse(body);

        const client = getGeminiClient(apiKey || process.env.GEMINI_API_KEY);

        // Build Veo-optimized prompt
        const veoPrompt = `${prompt}, cinematic quality, smooth motion, TikTok style, vertical video, 8K, commercial photography lighting, photorealistic`;

        const isFallback = (e: any): boolean => {
            const dump = JSON.stringify(e ?? {}).toLowerCase();
            return dump.includes("503") || dump.includes("404") || dump.includes("429") ||
                !!(e?.message ?? "").toLowerCase().match(/unavailable|high demand|overloaded|exhausted|quota|not found|no longer/);
        };

        let operation: any;
        let modelUsed = VEO_MODEL;

        const tryVeo = async (model: string) => {
            const contents: any[] = [{
                role: "user",
                parts: [
                    {
                        inlineData: {
                            mimeType: imageMimeType,
                            data: imageBase64,
                        }
                    },
                    { text: veoPrompt }
                ]
            }];

            return client.models.generateVideos({
                model,
                contents,
                config: {
                    aspectRatio,
                    numberOfVideos: 1,
                    durationSeconds: 6,
                } as any,
            });
        };

        try {
            operation = await tryVeo(VEO_MODEL);
        } catch (e1: any) {
            if (isFallback(e1)) {
                console.warn(`[generate-video] ${VEO_MODEL} failed → ${VEO_FALLBACK}`);
                modelUsed = VEO_FALLBACK;
                operation = await tryVeo(VEO_FALLBACK);
            } else throw e1;
        }

        // Poll for completion (Veo returns a long-running operation)
        let result = operation;
        let attempts = 0;
        const maxAttempts = 30; // 30 * 5s = 2.5 min max

        while (!result?.done && attempts < maxAttempts) {
            await new Promise(r => setTimeout(r, 5000));
            result = await client.operations.get({ operation: result });
            attempts++;
            console.log(`[generate-video] Polling attempt ${attempts}, done=${result?.done}`);
        }

        if (!result?.done) {
            return NextResponse.json(
                { success: false, error: "视频生成超时，请重试（Veo 通常需要 1-3 分钟）" },
                { status: 504 }
            );
        }

        if (result?.error) {
            throw new Error(result.error.message || "Veo 视频生成失败");
        }

        // Extract video data
        const videos = result?.response?.generatedVideos ?? [];
        if (!videos.length) {
            return NextResponse.json(
                { success: false, error: "Veo 未返回视频数据，请重试" },
                { status: 500 }
            );
        }

        const video = videos[0];
        const videoUri = video?.video?.uri;
        const videoB64 = video?.video?.data; // Some models return base64 directly

        return NextResponse.json({
            success: true,
            videoUri,
            videoBase64: videoB64,
            modelUsed,
            sceneLabel,
        });
    } catch (error: any) {
        console.error("[generate-video] Error:", error);
        return NextResponse.json(
            { success: false, error: error.message || "视频生成失败，请检查 API Key 或稍后重试" },
            { status: 500 }
        );
    }
}
