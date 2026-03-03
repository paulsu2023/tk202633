import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/gemini";
import { z } from "zod";

const Schema = z.object({
    productName: z.string(),
    coreSellingPoints: z.array(z.string()),
    targetAudience: z.string(),
    promotionAngles: z.array(z.string()),
    platform: z.enum(["xiaohongshu", "tiktok", "instagram", "wechat", "douyin"]),
    tone: z.enum(["excited", "professional", "casual", "storytelling"]).optional(),
    apiKey: z.string().optional(),
});

const PLATFORM_GUIDES: Record<string, string> = {
    xiaohongshu: "小红书风格：emoji丰富、标题吸睛、带#话题标签、种草口吻、亲测体验感、字数200-500字",
    tiktok: "TikTok/英文风格：简洁有力、Hook开头、CTA结尾、hashtags、字数100-200字",
    instagram: "Instagram英文风格：时尚简洁、生活方式感、hashtags30个、字数150-300字",
    wechat: "朋友圈风格：真诚自然、生活感强、不过度营销、emoji适量、字数100-200字",
    douyin: "抖音风格：口语化、有梗有料、互动感强、emoji丰富、字数150-300字",
};

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { productName, coreSellingPoints, targetAudience, promotionAngles, platform, tone, apiKey } =
            Schema.parse(body);

        const client = getGeminiClient(apiKey || process.env.GEMINI_API_KEY);

        const prompt = `你是顶级社交媒体带货文案专家。

产品：${productName}
核心卖点：${coreSellingPoints.join("、")}
目标人群：${targetAudience}
推广角度：${promotionAngles.slice(0, 2).join("、")}
文案风格：${tone || "excited"}

请按照以下平台规范生成文案：
${PLATFORM_GUIDES[platform]}

返回JSON格式：
{
  "title": "标题（吸睛标题，小红书必须有emoji）",
  "body": "正文内容",
  "hashtags": ["标签1", "标签2", "标签3"],
  "cta": "行动号召语"
}

只返回JSON，不要额外文字。`;

        // Robust fallback: serialize full error to catch any status field format
        const needFallback = (e: any) => {
            const dump = JSON.stringify(e ?? {}).toLowerCase();
            return dump.includes("503") || dump.includes("404") || dump.includes("429") ||
                (e?.message ?? "").toLowerCase().match(/unavailable|high demand|overloaded|exhausted|quota|not found|no longer/);
        };

        let response: any;
        try {
            response = await client.models.generateContent({
                model: "gemini-3-pro-preview",
                contents: [{ role: "user", parts: [{ text: prompt }] }],
            });
        } catch (e1: any) {
            if (needFallback(e1)) {
                console.warn("[copy] Primary failed → gemini-2.5-flash");
                try {
                    response = await client.models.generateContent({
                        model: "gemini-2.5-flash",
                        contents: [{ role: "user", parts: [{ text: prompt }] }],
                    });
                } catch (e2: any) {
                    console.warn("[copy] 2.5-flash failed → gemini-1.5-flash");
                    response = await client.models.generateContent({
                        model: "gemini-1.5-flash",
                        contents: [{ role: "user", parts: [{ text: prompt }] }],
                    });
                }
            } else throw e1;
        }

        const rawText = response.candidates?.[0]?.content?.parts?.[0]?.text || "";
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error("AI 返回格式异常");

        const copyData = JSON.parse(jsonMatch[0]);

        return NextResponse.json({ success: true, data: copyData, platform });
    } catch (error: any) {
        console.error("[generate-copy] Error:", error);
        return NextResponse.json(
            { success: false, error: error.message || "文案生成失败" },
            { status: 500 }
        );
    }
}
