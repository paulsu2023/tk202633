import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/gemini";
import { z } from "zod";

// Image model config — mirrors GitHub constants.ts
const IMAGE_MODEL_PRO = "gemini-3-pro-image-preview";    // Banana Pro (highest quality)
const IMAGE_MODEL_FALLBACK = "gemini-3.1-flash-image-preview"; // Fast fallback

const Schema = z.object({
    prompt: z.string().min(1),
    productImageBase64: z.string().optional(),
    productImageMimeType: z.string().optional(),
    style: z.enum(["social_media", "poster", "story", "banner"]).optional(),
    apiKey: z.string().optional(),
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { prompt, productImageBase64, productImageMimeType, style, apiKey } = Schema.parse(body);

        const client = getGeminiClient(apiKey || process.env.GEMINI_API_KEY);

        const styleGuide: Record<string, string> = {
            social_media: "social media post, vibrant colors, clean composition, product showcase, lifestyle photography style",
            poster: "promotional poster, eye-catching design, bold typography space, luxury feel",
            story: "vertical story format, 9:16 ratio feel, Instagram story style, engaging visual",
            banner: "wide banner layout, 16:9, professional marketing banner, clear product display",
        };

        const fullPrompt = `${prompt}, ${styleGuide[style || "social_media"]}, high quality, 4K, photorealistic, stunning visual, commercial photography`;

        const parts: any[] = [];

        // Add product image for reference if provided
        if (productImageBase64) {
            parts.push({
                inlineData: {
                    data: productImageBase64,
                    mimeType: productImageMimeType || "image/jpeg",
                },
            });
            parts.push({
                text: `Using this product image as reference, create a stunning social media marketing image: ${fullPrompt}`,
            });
        } else {
            parts.push({ text: `Create a stunning social media marketing image: ${fullPrompt}` });
        }

        // Helper to call a specific model
        const callModel = async (model: string) =>
            client.models.generateContent({
                model,
                contents: [{ role: "user", parts }],
                config: { responseModalities: ["TEXT", "IMAGE"] },
            });

        // ── Robust fallback for image generation ─────────────────────────
        // @google/genai SDK status field format is inconsistent; use full serialization
        const imgNeedFallback = (e: any): boolean => {
            const dump = JSON.stringify(e ?? {}).toLowerCase();
            return dump.includes("503") || dump.includes("404") || dump.includes("429") ||
                !!(e?.message ?? "").toLowerCase().match(/unavailable|high demand|overloaded|exhausted|quota|not found|no longer/);
        };

        let response: any;
        let actualModel = IMAGE_MODEL_PRO;
        try {
            response = await callModel(IMAGE_MODEL_PRO);
        } catch (e1: any) {
            if (imgNeedFallback(e1)) {
                console.warn(`[generate-image] Banana Pro failed → ${IMAGE_MODEL_FALLBACK}`);
                actualModel = IMAGE_MODEL_FALLBACK;
                try {
                    response = await callModel(IMAGE_MODEL_FALLBACK);
                } catch (e2: any) {
                    // Last resort: use stable image generation model
                    console.warn("[generate-image] Flash Image failed → gemini-2.0-flash-exp-image-generation");
                    actualModel = "gemini-2.0-flash-exp-image-generation";
                    response = await callModel("gemini-2.0-flash-exp-image-generation");
                }
            } else throw e1;
        }

        const responseParts = response.candidates?.[0]?.content?.parts || [];
        const images = responseParts
            .filter((p: any) => p.inlineData)
            .map((p: any) => ({
                data: p.inlineData.data,
                mimeType: p.inlineData.mimeType,
            }));

        const text = responseParts
            .filter((p: any) => p.text)
            .map((p: any) => p.text)
            .join("\n");

        if (images.length === 0) {
            return NextResponse.json(
                { success: false, error: "图片生成失败，模型未返回图片数据，请重试" },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true, images, text, actualModelUsed: actualModel });
    } catch (error: any) {
        console.error("[generate-image] Error:", error);
        return NextResponse.json(
            { success: false, error: error.message || "图片生成失败，请重试" },
            { status: 500 }
        );
    }
}
