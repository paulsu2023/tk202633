"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
    SearchCode, Upload, X, Sparkles, ChevronDown, ChevronUp,
    Globe, Languages, Film, AlertTriangle, CheckCircle, ShieldAlert,
    ImageIcon, Mic, Tag, Users, TrendingUp, Lightbulb, Wand2, ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

const MARKETS = [
    { value: "US", label: "🇺🇸 美国 (United States)", enabled: true },
    { value: "UK", label: "🇬🇧 英国 (United Kingdom)", enabled: true },
    { value: "TH", label: "🇹🇭 泰国 (Thailand)", enabled: true },
    { value: "MY", label: "🇲🇾 马来西亚 (Malaysia)", enabled: true },
    { value: "JP", label: "🇯🇵 日本 (Japan)", enabled: true },
    { value: "KR", label: "🇰🇷 韩国 (South Korea)", enabled: true },
    { value: "CN", label: "🇨🇳 中国 (China)", enabled: true },
    { value: "DE", label: "🇩🇪 德国 (Germany)", enabled: true },
    { value: "FR", label: "🇫🇷 法国 (France)", enabled: true },
];

const LANGUAGES = [
    "English", "Chinese", "Japanese", "Korean", "Thai",
    "Malay", "German", "French", "Spanish", "Vietnamese",
];

interface SceneDraft {
    id: string;
    visual: string;
    visual_en: string;
    action: string;
    action_en: string;
    camera: string;
    camera_en: string;
    dialogue: string;
    dialogue_cn: string;
    prompt: { imagePrompt: string; textPrompt?: string };
}

interface ComplianceCheck {
    isCompliant: boolean;
    riskLevel: "Safe" | "Warning" | "High Risk";
    report: string;
    culturalNotes: string;
}

interface AnalysisResult {
    productType: string;
    sellingPoints: string;
    targetAudience: string;
    hook: string;
    painPoints: string;
    strategy: string;
    assignedVoice: string;
    complianceCheck: ComplianceCheck;
    scenes: SceneDraft[];
}

const riskColors = {
    Safe: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
    Warning: "text-amber-400 border-amber-500/30 bg-amber-500/10",
    "High Risk": "text-red-400 border-red-500/30 bg-red-500/10",
};

const riskIcons = {
    Safe: CheckCircle,
    Warning: AlertTriangle,
    "High Risk": ShieldAlert,
};

export default function AnalyzePage() {
    // Product info
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [creativeIdeas, setCreativeIdeas] = useState("");
    const [targetMarket, setTargetMarket] = useState("US");
    const [targetLanguage, setTargetLanguage] = useState("English");
    const [sceneCount, setSceneCount] = useState(5);

    // Images
    const [productImages, setProductImages] = useState<string[]>([]);
    const [modelImages, setModelImages] = useState<string[]>([]);
    const [backgroundImages, setBackgroundImages] = useState<string[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const [modelPreviews, setModelPreviews] = useState<string[]>([]);
    const [bgPreviews, setBgPreviews] = useState<string[]>([]);

    // State
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<AnalysisResult | null>(null);
    const [activeScene, setActiveScene] = useState(0);
    const [showAdvanced, setShowAdvanced] = useState(false);

    const productFileRef = useRef<HTMLInputElement>(null);
    const modelFileRef = useRef<HTMLInputElement>(null);
    const bgFileRef = useRef<HTMLInputElement>(null);

    const fileToBase64 = (file: File): Promise<string> =>
        new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const full = e.target?.result as string;
                resolve(full.split(",")[1]); // strip prefix
            };
            reader.readAsDataURL(file);
        });

    const addImages = useCallback(
        async (
            files: FileList,
            setter: React.Dispatch<React.SetStateAction<string[]>>,
            previewSetter: React.Dispatch<React.SetStateAction<string[]>>,
            max: number
        ) => {
            const toAdd = Array.from(files).slice(0, max);
            const base64s = await Promise.all(toAdd.map(fileToBase64));
            const previews = toAdd.map((f) => URL.createObjectURL(f));
            setter((prev) => [...prev, ...base64s].slice(0, max));
            previewSetter((prev) => [...prev, ...previews].slice(0, max));
        },
        []
    );

    const handleAnalyze = async () => {
        if (!title.trim()) { toast.error("请输入产品标题"); return; }
        const apiKey = localStorage.getItem("gemini_api_key") || "";
        if (!apiKey) { toast.error('请先在"设置"中配置 API Key'); return; }

        setLoading(true);
        setResult(null);
        try {
            const res = await fetch("/api/analyze-product", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title, description, creativeIdeas,
                    targetMarket, targetLanguage, sceneCount,
                    imageBase64s: productImages,
                    modelImageBase64s: modelImages,
                    backgroundBase64s: backgroundImages,
                    apiKey,
                }),
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);

            setResult(data.data);
            setActiveScene(0);
            // Persist for other pages
            sessionStorage.setItem("product_analysis_v2", JSON.stringify(data.data));
            sessionStorage.setItem("product_title", title);
            if (productImages[0]) {
                sessionStorage.setItem("product_image_b64", productImages[0]);
                sessionStorage.setItem("product_image_mime", "image/jpeg");
            }
            toast.success("✨ 分析完成！已生成完整分镜脚本");
        } catch (err: any) {
            toast.error(err.message || "分析失败，请重试");
        } finally {
            setLoading(false);
        }
    };

    const ImageUploadZone = ({
        label, previews, onAdd, onRemove, max, fileRef, hint
    }: {
        label: string;
        previews: string[];
        onAdd: (files: FileList) => void;
        onRemove: (i: number) => void;
        max: number;
        fileRef: React.RefObject<HTMLInputElement>;
        hint?: string;
    }) => (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <label className="text-sm font-medium">{label}</label>
                {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
            </div>
            <div className="flex flex-wrap gap-2">
                {previews.map((p, i) => (
                    <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-border/50">
                        <img src={p} alt="" className="w-full h-full object-cover" />
                        <button
                            onClick={() => onRemove(i)}
                            className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                        >
                            <X className="w-4 h-4 text-white" />
                        </button>
                    </div>
                ))}
                {previews.length < max && (
                    <button
                        onClick={() => fileRef.current?.click()}
                        className="w-16 h-16 rounded-lg border-2 border-dashed border-border/50 hover:border-violet-500/50 flex flex-col items-center justify-center gap-0.5 transition-colors group"
                    >
                        <Upload className="w-4 h-4 text-muted-foreground group-hover:text-violet-400" />
                        <span className="text-xs text-muted-foreground">添加</span>
                    </button>
                )}
                <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => e.target.files && onAdd(e.target.files)}
                />
            </div>
        </div>
    );

    return (
        <div className="flex-1 p-6 lg:p-8 space-y-6">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <SearchCode className="w-6 h-6 text-violet-400" />
                    AI 产品分析 & 分镜脚本
                </h1>
                <p className="text-muted-foreground mt-1">
                    输入产品信息，AI 团队自动生成 TikTok 分镜脚本、文案、合规报告
                </p>
            </motion.div>

            <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
                {/* ── Left: Input Column ── */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="xl:col-span-2 space-y-4"
                >
                    {/* Basic Info */}
                    <div className="glass-card p-5 space-y-4">
                        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                            产品信息
                        </h2>
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium">产品标题 *</label>
                            <Input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="粘贴电商产品标题..."
                                className="bg-background/50"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium">产品描述</label>
                            <Textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="粘贴产品详情页描述、卖点、参数..."
                                rows={3}
                                className="bg-background/50 resize-none text-sm"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium flex items-center gap-1.5">
                                <Wand2 className="w-3.5 h-3.5 text-pink-400" />创意方向
                                <span className="text-muted-foreground font-normal text-xs">（可选）</span>
                            </label>
                            <Textarea
                                value={creativeIdeas}
                                onChange={(e) => setCreativeIdeas(e.target.value)}
                                placeholder="如：用悬疑开场、ASMR风格、情侣互动剧情..."
                                rows={2}
                                className="bg-background/50 resize-none text-sm"
                            />
                        </div>
                    </div>

                    {/* Images */}
                    <div className="glass-card p-5 space-y-4">
                        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                            上传图片
                        </h2>
                        <ImageUploadZone
                            label="产品图片"
                            previews={imagePreviews}
                            onAdd={(f) => addImages(f, setProductImages, setImagePreviews, 3)}
                            onRemove={(i) => {
                                setProductImages((p) => p.filter((_, idx) => idx !== i));
                                setImagePreviews((p) => p.filter((_, idx) => idx !== i));
                            }}
                            max={3}
                            fileRef={productFileRef}
                            hint="最多3张"
                        />
                        <ImageUploadZone
                            label="模特参考图"
                            previews={modelPreviews}
                            onAdd={(f) => addImages(f, setModelImages, setModelPreviews, 2)}
                            onRemove={(i) => {
                                setModelImages((p) => p.filter((_, idx) => idx !== i));
                                setModelPreviews((p) => p.filter((_, idx) => idx !== i));
                            }}
                            max={2}
                            fileRef={modelFileRef}
                            hint="最多2张"
                        />
                        <ImageUploadZone
                            label="背景参考图"
                            previews={bgPreviews}
                            onAdd={(f) => addImages(f, setBackgroundImages, setBgPreviews, 1)}
                            onRemove={(i) => {
                                setBackgroundImages((p) => p.filter((_, idx) => idx !== i));
                                setBgPreviews((p) => p.filter((_, idx) => idx !== i));
                            }}
                            max={1}
                            fileRef={bgFileRef}
                            hint="最多1张"
                        />
                    </div>

                    {/* Settings */}
                    <div className="glass-card p-5 space-y-4">
                        <button
                            onClick={() => setShowAdvanced(!showAdvanced)}
                            className="flex items-center justify-between w-full text-sm font-semibold text-muted-foreground uppercase tracking-wider"
                        >
                            <span className="flex items-center gap-2"><Globe className="w-4 h-4" />目标市场 & 语言</span>
                            {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>

                        <AnimatePresence>
                            {(true) && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="space-y-3 overflow-hidden"
                                >
                                    <div className="space-y-1.5">
                                        <label className="text-xs text-muted-foreground">目标市场</label>
                                        <select
                                            value={targetMarket}
                                            onChange={(e) => setTargetMarket(e.target.value)}
                                            className="w-full px-3 py-2 rounded-lg bg-background/50 border border-border/50 text-sm outline-none focus:border-violet-500/50 transition-colors"
                                        >
                                            {MARKETS.map((m) => (
                                                <option key={m.value} value={m.value}>{m.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs text-muted-foreground">输出语言（对白/文案）</label>
                                        <select
                                            value={targetLanguage}
                                            onChange={(e) => setTargetLanguage(e.target.value)}
                                            className="w-full px-3 py-2 rounded-lg bg-background/50 border border-border/50 text-sm outline-none focus:border-violet-500/50 transition-colors"
                                        >
                                            {LANGUAGES.map((l) => (
                                                <option key={l} value={l}>{l}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs text-muted-foreground flex items-center justify-between">
                                            <span><Film className="w-3 h-3 inline mr-1" />分镜数量</span>
                                            <span className="text-violet-400 font-semibold">{sceneCount === 0 ? "自动" : `${sceneCount} 幕`}</span>
                                        </label>
                                        <input
                                            type="range"
                                            min={0}
                                            max={8}
                                            value={sceneCount}
                                            onChange={(e) => setSceneCount(Number(e.target.value))}
                                            className="w-full accent-violet-500"
                                        />
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>自动</span>
                                            <span>8幕</span>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <Button
                        onClick={handleAnalyze}
                        disabled={loading || !title.trim()}
                        className="w-full gradient-btn py-6 text-base font-semibold"
                    >
                        {loading ? (
                            <span className="flex items-center gap-2">
                                <span className="flex gap-1">
                                    {[0, 1, 2].map(i => (
                                        <motion.span key={i} className="w-2 h-2 rounded-full bg-white inline-block"
                                            animate={{ y: [0, -6, 0] }}
                                            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                                        />
                                    ))}
                                </span>
                                5位AI专家团队正在分析...
                            </span>
                        ) : (
                            <><Sparkles className="w-5 h-5 mr-2" />启动 AI 分析 & 生成脚本</>
                        )}
                    </Button>
                </motion.div>

                {/* ── Right: Results Column ── */}
                <div className="xl:col-span-3 space-y-4">
                    <AnimatePresence mode="wait">
                        {!result ? (
                            <motion.div
                                key="placeholder"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="glass-card p-12 flex flex-col items-center justify-center text-center min-h-96"
                            >
                                <div className="w-20 h-20 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-6">
                                    <Film className="w-10 h-10 text-violet-400" />
                                </div>
                                <h3 className="font-semibold text-lg mb-2">等待分析</h3>
                                <p className="text-muted-foreground text-sm max-w-xs leading-relaxed">
                                    填写产品信息后点击"启动 AI 分析"，将由5位专家团队生成完整的TikTok分镜脚本
                                </p>
                                <div className="mt-6 grid grid-cols-2 gap-3 w-full max-w-xs">
                                    {["产品卖点分析", "合规检查", "分镜脚本", "图像提示词"].map((item) => (
                                        <div key={item} className="px-3 py-2 rounded-lg bg-background/50 text-xs text-muted-foreground text-center border border-border/30">
                                            {item}
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="result"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-4"
                            >
                                {/* Analysis Summary */}
                                <div className="glass-card p-5 space-y-4">
                                    <div className="flex items-start justify-between gap-3 flex-wrap">
                                        <div>
                                            <h2 className="font-bold text-lg">{result.productType}</h2>
                                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                                                <Badge variant="secondary">分镜 {result.scenes.length} 幕</Badge>
                                                <Badge variant="outline" className="text-violet-300 border-violet-500/30">
                                                    <Mic className="w-3 h-3 mr-1" />{result.assignedVoice}
                                                </Badge>
                                            </div>
                                        </div>
                                        {/* Compliance Badge */}
                                        {result.complianceCheck && (() => {
                                            const RiskIcon = riskIcons[result.complianceCheck.riskLevel];
                                            return (
                                                <Badge className={`${riskColors[result.complianceCheck.riskLevel]} border text-xs px-3 py-1`}>
                                                    <RiskIcon className="w-3 h-3 mr-1" />
                                                    {result.complianceCheck.riskLevel}
                                                </Badge>
                                            );
                                        })()}
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <InfoBlock icon={TrendingUp} color="text-amber-400" label="核心卖点" text={result.sellingPoints} />
                                        <InfoBlock icon={Users} color="text-violet-400" label="目标受众" text={result.targetAudience} />
                                        <InfoBlock icon={Lightbulb} color="text-pink-400" label="开场钩子" text={result.hook} />
                                        <InfoBlock icon={Tag} color="text-teal-400" label="推广策略" text={result.strategy} />
                                    </div>

                                    {/* Compliance Details */}
                                    {result.complianceCheck && (
                                        <div className={`p-3 rounded-xl border text-xs space-y-1 ${riskColors[result.complianceCheck.riskLevel]}`}>
                                            <p className="font-semibold flex items-center gap-1">
                                                {result.complianceCheck.riskLevel === "Safe" ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                                                合规报告
                                            </p>
                                            <p className="opacity-80 leading-relaxed">{result.complianceCheck.report}</p>
                                            {result.complianceCheck.culturalNotes && (
                                                <p className="opacity-70">💡 {result.complianceCheck.culturalNotes}</p>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Storyboard Scenes */}
                                <div className="glass-card p-5 space-y-4">
                                    <h3 className="font-semibold flex items-center gap-2">
                                        <Film className="w-4 h-4 text-violet-400" />
                                        分镜脚本（{result.scenes.length} 幕）
                                    </h3>

                                    {/* Scene tabs */}
                                    <div className="flex flex-wrap gap-2">
                                        {result.scenes.map((_, i) => (
                                            <button
                                                key={i}
                                                onClick={() => setActiveScene(i)}
                                                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${activeScene === i
                                                    ? "gradient-btn text-white"
                                                    : "bg-background/50 text-muted-foreground hover:text-foreground border border-border/30"
                                                    }`}
                                            >
                                                Scene {i + 1}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Active Scene Detail */}
                                    <AnimatePresence mode="wait">
                                        {result.scenes[activeScene] && (
                                            <motion.div
                                                key={activeScene}
                                                initial={{ opacity: 0, x: 10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -10 }}
                                                transition={{ duration: 0.2 }}
                                                className="space-y-3"
                                            >
                                                {[
                                                    { label: "🎬 画面内容", cn: result.scenes[activeScene].visual, en: result.scenes[activeScene].visual_en },
                                                    { label: "🎭 动作", cn: result.scenes[activeScene].action, en: result.scenes[activeScene].action_en },
                                                    { label: "📷 运镜", cn: result.scenes[activeScene].camera, en: result.scenes[activeScene].camera_en },
                                                ].map((item) => (
                                                    <div key={item.label} className="space-y-1">
                                                        <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
                                                        <div className="px-3 py-2 rounded-lg bg-background/50 border border-border/20">
                                                            <p className="text-sm text-foreground">{item.cn}</p>
                                                            <p className="text-xs text-muted-foreground mt-1 italic">{item.en}</p>
                                                        </div>
                                                    </div>
                                                ))}

                                                <div className="space-y-1">
                                                    <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                                                        <Mic className="w-3 h-3" />💬 对白
                                                    </span>
                                                    <div className="px-3 py-2 rounded-lg bg-violet-500/10 border border-violet-500/20">
                                                        <p className="text-sm font-medium text-violet-200">{result.scenes[activeScene].dialogue}</p>
                                                        <p className="text-xs text-violet-300/60 mt-1">{result.scenes[activeScene].dialogue_cn}</p>
                                                    </div>
                                                </div>

                                                <div className="space-y-1">
                                                    <span className="text-xs font-medium text-muted-foreground">🖼️ 图像生成提示词</span>
                                                    <div className="px-3 py-2 rounded-lg bg-background/30 border border-border/20">
                                                        <p className="text-xs text-muted-foreground leading-relaxed font-mono">
                                                            {result.scenes[activeScene].prompt.imagePrompt}
                                                        </p>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                {/* Go to image studio */}
                                <Link href="/dashboard/image-studio">
                                    <Button className="w-full gradient-btn gap-2 py-5">
                                        <ImageIcon className="w-4 h-4" />
                                        前往图片工作室 — 生成分镜图片
                                        <ArrowRight className="w-4 h-4" />
                                    </Button>
                                </Link>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}

function InfoBlock({
    icon: Icon, color, label, text,
}: {
    icon: any; color: string; label: string; text: string;
}) {
    return (
        <div className="p-3 rounded-xl bg-background/50 border border-border/20 space-y-1">
            <div className={`flex items-center gap-1.5 text-xs font-medium ${color}`}>
                <Icon className="w-3.5 h-3.5" />{label}
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">{text}</p>
        </div>
    );
}
