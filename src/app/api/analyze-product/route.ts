import { NextRequest, NextResponse } from "next/server";
import { getGeminiClient } from "@/lib/gemini";
import { z } from "zod";

// Model config — mirrors GitHub project constants.ts
const MODEL_PRIMARY = "gemini-3-pro-preview";   // Gemini 3.0 Pro (highest quality)
const MODEL_FALLBACK = "gemini-2.5-flash";        // Fallback with higher quota

const Schema = z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    creativeIdeas: z.string().optional(),
    targetMarket: z.string().default("US"),
    targetLanguage: z.string().default("English"),
    sceneCount: z.number().min(0).max(10).default(5),
    imageBase64s: z.array(z.string()).optional(),
    modelImageBase64s: z.array(z.string()).optional(),
    backgroundBase64s: z.array(z.string()).optional(),
    apiKey: z.string().optional(),
});

const VOICE_PROFILES: Record<string, string> = {
    Kore: "Female, Young Adult (20-30s), Clear, Energetic, Professional. Best for fashion, beauty, lifestyle.",
    Fenrir: "Male, Adult (30-40s), Deep, Authoritative, Resonant. Best for tech, gadgets, luxury.",
    Puck: "Male, Young Adult (20s), Playful, Casual, Friendly. Best for gaming, trends.",
    Charon: "Male, Older Adult (50s+), Cinematic, Dramatic. Best for storytelling, trust-based.",
    Zephyr: "Female, Young Adult (20-30s), Soft, Calm, ASMR-style. Best for skincare, wellness.",
};

const MARKET_CONTEXT: Record<string, { language: string; culture: string }> = {
    US: { language: "English", culture: "Western American, energetic, diverse, direct" },
    UK: { language: "English", culture: "British, sophisticated, witty" },
    TH: { language: "Thai", culture: "Thai ethnicity, Southeast Asian style" },
    MY: { language: "Malay", culture: "Malaysian, Southeast Asian multicultural style" },
    JP: { language: "Japanese", culture: "Japanese, modern, polished" },
    KR: { language: "Korean", culture: "Korean, K-beauty influenced, trendy" },
    CN: { language: "Chinese", culture: "Chinese, practical, value-focused" },
    DE: { language: "German", culture: "German/European, minimalist, professional" },
    FR: { language: "French", culture: "French, elegant, artistic" },
};

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            title, description, creativeIdeas, targetMarket, targetLanguage,
            sceneCount, imageBase64s, modelImageBase64s, backgroundBase64s, apiKey,
        } = Schema.parse(body);

        const client = getGeminiClient(apiKey || process.env.GEMINI_API_KEY);
        const market = MARKET_CONTEXT[targetMarket] || MARKET_CONTEXT.US;
        const voiceList = Object.entries(VOICE_PROFILES).map(([n, d]) => `- ${n}: ${d}`).join("\n");
        const creativeInstruction = creativeIdeas?.trim()
            ? `\n  **用户创意方向（Creative Direction, 最高优先级，必须严格融入脚本）**:\n  ${creativeIdeas}`
            : "";

        const systemInstruction = `
  你是一个由5位世界顶级专家组成的 TikTok 电商创意团队，专攻 **${targetMarket}** 市场：

  1. **产品分析师 (Product Analyst)**:
     - 识别产品类型、材质、核心功能、独特卖点（USP）。
     - 对标竞品，提炼差异化优势。
     - 分析产品适合的内容表达形式（开箱、演示、生活场景等）。

  2. **营销大师 (Marketing Master)**:
     - 深度挖掘 **${targetMarket}** 市场用户的真实痛点与情感诉求。
     - 设计「前3秒强钩子」：必须是强烈的视觉冲击或语言悬念。
     - 为每个分镜设计高转化率的对白和CTA指令。

  3. **TikTok 合规专员 (Enhanced Compliance)**:
     - 深度审查内容是否符合 **${targetMarket}** 的法律法规（美国FTC、欧盟GDPR/CE等）。
     - 针对产品品类进行合规检查（保健品、美妆、电子产品有不同规则）。
     - 检查违禁词（'Guaranteed', 'Cure', 'Instant results' 等在特定市场的限制）。
     - 严查虚假宣传、夸大效果、误导性描述、医学声明。
     - 输出详细的风险评估报告和修改建议。

  4. **导演大师 (Director Master)**:
     - 设计视觉分镜，选定专业运镜（特写、推拉、跟随等）。
     - **Scene 1 必须精确定义模特特征**（年龄范围、发型/颜色、服装颜色/材质/款式，背景环境）。
     - **人物一致性（绝对禁止违反）**：Scene 2+ 的 visual_en 开头必须完整复制 Scene 1 的模特描述。
     - **产品一致性**：涉及产品时，必须用精确英文描述产品每个物理细节（颜色、材质、Logo、尺寸）。
     - **背景一致性**：设定一个简单、高格调、统一的场景（白色摄影棚/温馨卧室/自然采光家居），绝对禁止出现工厂/仓库/随意变换背景。
     - 每个 imagePrompt 必须是完整的、可独立使用的图像/视频生成提示词。

  5. **声音导演 (Voice Director)**:
     - 分析 Scene 1 的模特性别、年龄、产品调性。
     - 从以下专属声音列表中选择唯一最匹配的声音，写入 assignedVoice。
     - 如果 Scene 1 是年轻女性 → 必选 Kore 或 Zephyr；成熟男性 → 必选 Fenrir 或 Charon；绝对不能搞错性别！

  **可用声音列表 (Available Voices)**:
  ${voiceList}
${creativeInstruction}

  **核心输出语言规则（必须严格遵守）**:
  1. 分析报告 (productType, sellingPoints, targetAudience, hook, painPoints, strategy, complianceCheck): **全部中文**
  2. 分镜展示部分 (visual, action, camera): **中文**
  3. 对白翻译 (dialogue_cn): **中文**
  4. 分镜英文生成部分 (visual_en, action_en, camera_en, prompt.imagePrompt): **英文**（用于AI高质量图像/视频生成）
  5. 对白 (dialogue): **地道的 ${targetLanguage}**（用于TTS配音，严禁出现 "POV" "Stage direction" 等旁白词）
  6. assignedVoice: **必须**从声音列表中选一个英文名，严禁创造新名字

  **imagePrompt 质量规范（最重要）**:
  - 每个 imagePrompt 必须包含：场景描述 + 人物描述（若有） + 动作描述 + 产品描述（若有） + 运镜风格 + 画质标准
  - 画质基准词："photorealistic, 8K, commercial photography, studio lighting, sharp focus"
  - 严禁在 imagePrompt 中出现文字、水印、拼图、分屏
  - 适合直接输入 Veo 3 或 Imagen 进行生成

  请确保脚本首尾呼应，开头3秒有强烈的视觉或语言钩子（Hook）。
`;

        const parts: any[] = [];

        // Add product images (max 3), model reference images (max 2), background (max 1)
        const productImgs = (imageBase64s || []).slice(0, 3);
        const modelImgs = (modelImageBase64s || []).slice(0, 2);
        const bgImgs = (backgroundBase64s || []).slice(0, 1);

        [...productImgs, ...modelImgs, ...bgImgs].forEach((b64) => {
            if (b64) parts.push({ inlineData: { mimeType: "image/jpeg", data: b64 } });
        });

        // Prompt text — mirrors GitHub logic
        const sceneInstruction = sceneCount > 0
            ? `Generate exactly ${sceneCount} scenes TikTok script for target market: ${targetMarket} in language: ${targetLanguage}.`
            : `Generate a TikTok script for target market: ${targetMarket} in language: ${targetLanguage}. Determine the optimal number of scenes (usually 3-8) based on the content needs.`;

        parts.push({
            text: `${sceneInstruction}
  Product: ${title}
  Description: ${description || "Not specified"}

  IMPORTANT REMINDERS:
  - Scene 1 MUST define the specific model look (Age range, Hair color/style, Outfit color/style, Background).
  - Scene 2+ MUST copy that model description EXACTLY at the start of visual_en.
  - NO WAREHOUSES OR FACTORIES. Use Home/Studio/Lifestyle settings ONLY.
  - ENSURE dialogue is pure spoken words, NO 'POV' or stage directions.
  - CRITICAL: Select assignedVoice to match the visual character's exact gender and age vibe.
  - Each imagePrompt must be a COMPLETE, STANDALONE prompt suitable for Veo 3 or Imagen generation.
`
        });

        // Define the common response schema
        const responseSchema = {
            type: "object",
            properties: {
                productType: { type: "string" },
                sellingPoints: { type: "string" },
                targetAudience: { type: "string" },
                hook: { type: "string" },
                painPoints: { type: "string" },
                strategy: { type: "string" },
                assignedVoice: { type: "string" },
                complianceCheck: {
                    type: "object",
                    properties: {
                        isCompliant: { type: "boolean" },
                        riskLevel: { type: "string" },
                        report: { type: "string" },
                        culturalNotes: { type: "string" },
                    },
                    required: ["isCompliant", "riskLevel", "report", "culturalNotes"],
                },
                scenes: {
                    type: "array",
                    items: {
                        type: "object",
                        properties: {
                            id: { type: "string" },
                            visual: { type: "string" },
                            visual_en: { type: "string" },
                            action: { type: "string" },
                            action_en: { type: "string" },
                            camera: { type: "string" },
                            camera_en: { type: "string" },
                            dialogue: { type: "string" },
                            dialogue_cn: { type: "string" },
                            prompt: {
                                type: "object",
                                properties: {
                                    imagePrompt: { type: "string" },
                                    textPrompt: { type: "string" },
                                },
                                required: ["imagePrompt"],
                            },
                        },
                        required: ["id", "visual", "visual_en", "action", "action_en", "camera", "camera_en", "dialogue", "dialogue_cn", "prompt"],
                    },
                },
            },
            required: ["productType", "sellingPoints", "targetAudience", "hook", "painPoints", "strategy", "complianceCheck", "scenes", "assignedVoice"],
        };

        // ── 健壮降级逻辑 ──────────────────────────────────────────────
        // @google/genai SDK 的错误格式不稳定（status 可能是字符串 "503" 或数字）
        // 统一转为字符串做全文匹配
        let response: any;
        const tryGenerate = async (model: string) =>
            client.models.generateContent({
                model,
                contents: [{ role: "user", parts }],
                config: {
                    systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: responseSchema,
                } as any,
            });

        const isFallbackError = (e: any): boolean => {
            // Serialize the entire error object to catch any field that has the code
            const dump = JSON.stringify(e ?? {}).toLowerCase();
            const msg = (e?.message ?? "").toLowerCase();
            const needFallback =
                dump.includes("503") ||
                dump.includes("404") ||
                dump.includes("429") ||
                msg.includes("unavailable") ||
                msg.includes("high demand") ||
                msg.includes("overloaded") ||
                msg.includes("exhausted") ||
                msg.includes("quota") ||
                msg.includes("not found") ||
                msg.includes("no longer available") ||
                msg.includes("resource_exhausted");
            console.warn("[analyze] error dump:", dump);
            return needFallback;
        };

        try {
            response = await tryGenerate(MODEL_PRIMARY);
        } catch (primaryErr: any) {
            if (isFallbackError(primaryErr)) {
                console.warn(`[analyze] Primary failed → falling back to ${MODEL_FALLBACK}`);
                try {
                    response = await tryGenerate(MODEL_FALLBACK);
                } catch (fallbackErr: any) {
                    // Last resort: try gemini-1.5-flash which has the most quota
                    console.warn("[analyze] Fallback also failed, trying gemini-1.5-flash");
                    response = await tryGenerate("gemini-1.5-flash");
                }
            } else {
                throw primaryErr;
            }
        }

        let jsonText = (response as any).text || (response.candidates?.[0]?.content?.parts?.[0]?.text) || "{}";
        const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
        if (jsonMatch) jsonText = jsonMatch[0];

        const result = JSON.parse(jsonText);
        if (!result.scenes || !Array.isArray(result.scenes)) {
            throw new Error("AI 返回格式异常：缺少 scenes 数组");
        }

        return NextResponse.json({ success: true, data: result });
    } catch (error: any) {
        console.error("[analyze-product-v2]", error);
        return NextResponse.json(
            { success: false, error: error.message || "分析失败，请检查 API Key 后重试" },
            { status: 500 }
        );
    }
}
