"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { FileText, Sparkles, Copy, Check, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const PLATFORMS = [
    { id: "xiaohongshu", label: "小红书", emoji: "📕", color: "text-rose-400 border-rose-500/30" },
    { id: "douyin", label: "抖音", emoji: "🎵", color: "text-slate-300 border-slate-500/30" },
    { id: "tiktok", label: "TikTok", emoji: "🌐", color: "text-teal-400 border-teal-500/30" },
    { id: "wechat", label: "朋友圈", emoji: "💬", color: "text-green-400 border-green-500/30" },
    { id: "instagram", label: "Instagram", emoji: "📸", color: "text-pink-400 border-pink-500/30" },
];

const TONES = [
    { id: "excited", label: "热情种草" },
    { id: "professional", label: "专业测评" },
    { id: "casual", label: "随性分享" },
    { id: "storytelling", label: "故事叙述" },
];

interface CopyResult {
    title: string;
    body: string;
    hashtags: string[];
    cta: string;
}

interface CopyMap {
    [platform: string]: CopyResult;
}

export default function CopywritingPage() {
    const [productName, setProductName] = useState("");
    const [sellingPoints, setSellingPoints] = useState("");
    const [targetAudience, setTargetAudience] = useState("");
    const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(["xiaohongshu", "douyin"]);
    const [tone, setTone] = useState("excited");
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<CopyMap>({});
    const [activePlatform, setActivePlatform] = useState("xiaohongshu");
    const [copiedKey, setCopiedKey] = useState("");

    // Load from previous analysis
    useEffect(() => {
        const saved = sessionStorage.getItem("product_analysis");
        if (saved) {
            try {
                const data = JSON.parse(saved);
                setProductName(data.productName || "");
                setSellingPoints((data.coreSellingPoints || []).join("\n"));
                setTargetAudience(data.targetAudience || "");
            } catch { }
        }
    }, []);

    const togglePlatform = (id: string) => {
        setSelectedPlatforms((prev) =>
            prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
        );
    };

    const handleGenerate = async () => {
        if (!productName.trim()) { toast.error("请输入产品名称"); return; }
        if (selectedPlatforms.length === 0) { toast.error("请至少选择一个平台"); return; }
        const apiKey = localStorage.getItem("gemini_api_key") || "";
        if (!apiKey) { toast.error('请先在"设置"中配置 API Key'); return; }

        setLoading(true);
        setResults({});

        const points = sellingPoints.split("\n").filter(Boolean);
        const angles = ["展示核心功能", "强调性价比"];

        try {
            const promises = selectedPlatforms.map((platform) =>
                fetch("/api/generate-copy", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        productName,
                        coreSellingPoints: points,
                        targetAudience,
                        promotionAngles: angles,
                        platform,
                        tone,
                        apiKey,
                    }),
                }).then((r) => r.json())
            );

            const allResults = await Promise.all(promises);
            const map: CopyMap = {};
            allResults.forEach((res, i) => {
                if (res.success) map[selectedPlatforms[i]] = res.data;
            });
            setResults(map);
            setActivePlatform(selectedPlatforms[0]);
            toast.success("✨ 文案生成完成！");
        } catch (err: any) {
            toast.error(err.message || "生成失败");
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = async (key: string, text: string) => {
        await navigator.clipboard.writeText(text);
        setCopiedKey(key);
        toast.success("已复制到剪贴板");
        setTimeout(() => setCopiedKey(""), 2000);
    };

    const currentResult = results[activePlatform];

    return (
        <div className="flex-1 p-6 lg:p-8 space-y-6 max-w-5xl">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <FileText className="w-6 h-6 text-pink-400" />文案工作室
                </h1>
                <p className="text-muted-foreground mt-1">一键生成多平台专属推广文案</p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Left: Config */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-2 glass-card p-6 space-y-5"
                >
                    <div className="space-y-2">
                        <label className="text-sm font-medium">产品名称 *</label>
                        <input
                            value={productName}
                            onChange={(e) => setProductName(e.target.value)}
                            placeholder="如：网易严选纯棉T恤"
                            className="w-full px-3 py-2 rounded-lg bg-background/50 border border-border/50 text-sm outline-none focus:border-violet-500/50 transition-colors"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">核心卖点（每行一条）</label>
                        <Textarea
                            value={sellingPoints}
                            onChange={(e) => setSellingPoints(e.target.value)}
                            placeholder={"亲肤纯棉面料\n多色多码可选\n百搭基础款\n机洗不变形"}
                            rows={4}
                            className="bg-background/50 resize-none text-sm"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">目标人群</label>
                        <input
                            value={targetAudience}
                            onChange={(e) => setTargetAudience(e.target.value)}
                            placeholder="如：18-35岁追求品质生活的年轻人"
                            className="w-full px-3 py-2 rounded-lg bg-background/50 border border-border/50 text-sm outline-none focus:border-violet-500/50 transition-colors"
                        />
                    </div>

                    {/* Platform select */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">发布平台（可多选）</label>
                        <div className="flex flex-wrap gap-2">
                            {PLATFORMS.map((p) => (
                                <button
                                    key={p.id}
                                    onClick={() => togglePlatform(p.id)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${selectedPlatforms.includes(p.id)
                                        ? "gradient-btn text-white border-transparent"
                                        : "border-border/50 text-muted-foreground hover:border-violet-500/30"
                                        }`}
                                >
                                    {p.emoji} {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Tone select */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">文案风格</label>
                        <div className="grid grid-cols-2 gap-2">
                            {TONES.map((t) => (
                                <button
                                    key={t.id}
                                    onClick={() => setTone(t.id)}
                                    className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all ${tone === t.id
                                        ? "gradient-btn text-white border-transparent"
                                        : "border-border/50 text-muted-foreground hover:border-violet-500/30"
                                        }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <Button
                        onClick={handleGenerate}
                        disabled={loading}
                        className="w-full gradient-btn py-5 font-semibold"
                    >
                        {loading ? (
                            <span className="flex items-center gap-2">
                                <RefreshCw className="w-4 h-4 animate-spin" />生成中...
                            </span>
                        ) : (
                            <><Sparkles className="w-4 h-4 mr-2" />生成所有平台文案</>
                        )}
                    </Button>
                </motion.div>

                {/* Right: Results */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 }}
                    className="lg:col-span-3 glass-card p-6 space-y-4"
                >
                    {Object.keys(results).length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-center">
                            <FileText className="w-12 h-12 text-muted-foreground/30 mb-4" />
                            <p className="text-muted-foreground text-sm">文案生成结果将在这里显示</p>
                        </div>
                    ) : (
                        <>
                            {/* Platform tabs */}
                            <div className="flex flex-wrap gap-2">
                                {selectedPlatforms.filter((p) => results[p]).map((p) => {
                                    const platform = PLATFORMS.find((pl) => pl.id === p);
                                    return (
                                        <button
                                            key={p}
                                            onClick={() => setActivePlatform(p)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${activePlatform === p
                                                ? "gradient-btn text-white border-transparent"
                                                : "border-border/50 text-muted-foreground"
                                                }`}
                                        >
                                            {platform?.emoji} {platform?.label}
                                        </button>
                                    );
                                })}
                            </div>

                            <AnimatePresence mode="wait">
                                {currentResult && (
                                    <motion.div
                                        key={activePlatform}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="space-y-4"
                                    >
                                        {/* Title */}
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-medium text-muted-foreground uppercase">标题</span>
                                                <button
                                                    onClick={() => handleCopy(`title-${activePlatform}`, currentResult.title)}
                                                    className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                                                >
                                                    {copiedKey === `title-${activePlatform}` ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                                                    复制
                                                </button>
                                            </div>
                                            <p className="text-sm font-semibold p-3 rounded-lg bg-background/50 border border-border/30 leading-relaxed">
                                                {currentResult.title}
                                            </p>
                                        </div>

                                        {/* Body */}
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-medium text-muted-foreground uppercase">正文</span>
                                                <button
                                                    onClick={() => handleCopy(`body-${activePlatform}`, currentResult.body)}
                                                    className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                                                >
                                                    {copiedKey === `body-${activePlatform}` ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                                                    复制
                                                </button>
                                            </div>
                                            <pre className="text-sm text-muted-foreground p-3 rounded-lg bg-background/50 border border-border/30 whitespace-pre-wrap leading-relaxed font-sans">
                                                {currentResult.body}
                                            </pre>
                                        </div>

                                        {/* Hashtags */}
                                        <div className="space-y-2">
                                            <span className="text-xs font-medium text-muted-foreground uppercase">话题标签</span>
                                            <div className="flex flex-wrap gap-2">
                                                {currentResult.hashtags.map((tag) => (
                                                    <Badge key={tag} variant="secondary" className="text-teal-300 text-xs cursor-pointer"
                                                        onClick={() => handleCopy(`tag-${tag}`, `#${tag}`)}>
                                                        #{tag}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>

                                        {/* CTA */}
                                        <div className="p-3 rounded-lg bg-pink-500/10 border border-pink-500/20">
                                            <p className="text-xs text-pink-300 font-medium mb-1">行动号召</p>
                                            <p className="text-sm text-pink-200/80">{currentResult.cta}</p>
                                        </div>

                                        {/* Copy all */}
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="w-full"
                                            onClick={() =>
                                                handleCopy(
                                                    `all-${activePlatform}`,
                                                    `${currentResult.title}\n\n${currentResult.body}\n\n${currentResult.hashtags.map((t) => `#${t}`).join(" ")}\n\n${currentResult.cta}`
                                                )
                                            }
                                        >
                                            <Copy className="w-4 h-4 mr-2" />一键复制完整文案
                                        </Button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
