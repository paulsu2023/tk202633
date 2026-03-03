"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
    ImageIcon, Sparkles, Download, RefreshCw, Wand2, Film,
    ChevronLeft, ChevronRight, Check, Layers, Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";

const STYLES = [
    { id: "social_media", label: "📱 社交媒体", desc: "小红书/Instagram风格" },
    { id: "poster", label: "🎨 促销海报", desc: "震撼视觉，突出卖点" },
    { id: "story", label: "📖 竖版故事", desc: "抖音/TikTok Story" },
    { id: "banner", label: "🖼️ 横版Banner", desc: "电商平台横幅" },
];

const CAMERA_DEVICES = [
    { id: "", label: "默认" },
    { id: "iphone_16_pro_max", label: "iPhone 16 Pro Max", prompt: "shot on iPhone 16 Pro Max, 48MP raw, sharp focus, computational photography, natural HDR" },
    { id: "sony_a7r_v", label: "Sony A7R V", prompt: "shot on Sony A7R V, 61MP, shallow depth of field, bokeh, professional photography" },
    { id: "arri_alexa", label: "ARRI Alexa (电影级)", prompt: "shot on ARRI Alexa Mini, cinematic lighting, anamorphic lens, film look" },
    { id: "film_camera", label: "Film Camera (胶片感)", prompt: "shot on Kodak Portra 400, 35mm film grain, warm tones, analog" },
];

interface GeneratedImage {
    data: string;
    mimeType: string;
    sceneId?: string;
    sceneLabel?: string;
}

interface SceneDraft {
    id: string;
    visual: string;
    visual_en: string;
    prompt: { imagePrompt: string };
}

export default function ImageStudioPage() {
    const [prompt, setPrompt] = useState("");
    const [style, setStyle] = useState("social_media");
    const [cameraDevice, setCameraDevice] = useState("");
    const [loading, setLoading] = useState(false);
    const [images, setImages] = useState<GeneratedImage[]>([]);
    const [productImageBase64, setProductImageBase64] = useState("");
    const [productImageMime, setProductImageMime] = useState("");
    const [activeImageIndex, setActiveImageIndex] = useState(0);

    // Storyboard mode
    const [scenes, setScenes] = useState<SceneDraft[]>([]);
    const [activeSceneIndex, setActiveSceneIndex] = useState(0);
    const [generatingSceneIdx, setGeneratingSceneIdx] = useState<number | null>(null);
    const [sceneImages, setSceneImages] = useState<Record<string, GeneratedImage>>({});

    useEffect(() => {
        const imgB64 = sessionStorage.getItem("product_image_b64") || "";
        const imgMime = sessionStorage.getItem("product_image_mime") || "";
        setProductImageBase64(imgB64);
        setProductImageMime(imgMime);

        const saved = sessionStorage.getItem("product_analysis_v2");
        if (saved) {
            try {
                const data = JSON.parse(saved);
                if (data.scenes?.length) {
                    setScenes(data.scenes);
                    // Pre-fill prompt with Scene 1's image prompt
                    if (data.scenes[0]?.prompt?.imagePrompt) {
                        setPrompt(data.scenes[0].prompt.imagePrompt);
                    }
                }
            } catch { }
        }
    }, []);

    const getApiKey = () => localStorage.getItem("gemini_api_key") || "";

    const buildFullPrompt = (basePrompt: string) => {
        const styleGuide: Record<string, string> = {
            social_media: "social media post, vibrant colors, clean composition, lifestyle photography",
            poster: "promotional poster, eye-catching design, bold composition, luxury feel",
            story: "vertical 9:16 format, Instagram story style, engaging visual",
            banner: "wide 16:9 banner, professional marketing banner, clear product display",
        };
        const camera = CAMERA_DEVICES.find(c => c.id === cameraDevice);
        const cameraPrompt = camera?.prompt || "";
        return `${basePrompt}, ${styleGuide[style]}, ${cameraPrompt}, high quality, 4K, photorealistic, stunning commercial photography`.trim();
    };

    const generateImage = async (basePrompt: string, productB64?: string): Promise<GeneratedImage | null> => {
        const apiKey = getApiKey();
        if (!apiKey) { toast.error('请先在"设置"中配置 API Key'); return null; }

        const res = await fetch("/api/generate-image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                prompt: buildFullPrompt(basePrompt),
                productImageBase64: productB64 || productImageBase64,
                productImageMimeType: productImageMime,
                style,
                apiKey,
            }),
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error);
        return data.images[0] ?? null;
    };

    const handleFreeGenerate = async () => {
        if (!prompt.trim()) { toast.error("请输入图片描述"); return; }
        setLoading(true);
        try {
            const img = await generateImage(prompt);
            if (img) {
                setImages((prev) => [img, ...prev]);
                setActiveImageIndex(0);
                toast.success("✨ 图片生成成功！");
            }
        } catch (err: any) {
            toast.error(err.message || "图片生成失败，请重试");
        } finally {
            setLoading(false);
        }
    };

    const handleSceneGenerate = async (scene: SceneDraft, idx: number) => {
        setGeneratingSceneIdx(idx);
        try {
            const img = await generateImage(scene.prompt.imagePrompt);
            if (img) {
                const newEntry = { ...img, sceneId: scene.id, sceneLabel: `Scene ${idx + 1}` };
                setSceneImages((prev) => {
                    const updated = { ...prev, [scene.id]: newEntry };
                    // Persist to sessionStorage for video studio
                    const b64Map: Record<string, string> = {};
                    const mimeMap: Record<string, string> = {};
                    Object.entries(updated).forEach(([id, v]) => { b64Map[id] = v.data; mimeMap[id] = v.mimeType; });
                    sessionStorage.setItem("scene_images_map", JSON.stringify({ b64: b64Map, mime: mimeMap }));
                    return updated;
                });
                toast.success(`✨ Scene ${idx + 1} 图片生成完成`);
            }
        } catch (err: any) {
            toast.error(`Scene ${idx + 1} 生成失败：${err.message}`);
        } finally {
            setGeneratingSceneIdx(null);
        }
    };

    const handleDownload = (imageData: string, mimeType: string, name: string) => {
        const ext = mimeType.split("/")[1] || "png";
        const link = document.createElement("a");
        link.href = `data:${mimeType};base64,${imageData}`;
        link.download = `${name}.${ext}`;
        link.click();
        toast.success("图片已下载");
    };

    const handleGenerateAll = async () => {
        const apiKey = getApiKey();
        if (!apiKey) { toast.error("请先配置 API Key"); return; }
        toast.info("开始逐幕生成图片，请耗心等待...");
        const updatedImages: Record<string, GeneratedImage> = { ...sceneImages };
        for (let i = 0; i < scenes.length; i++) {
            setGeneratingSceneIdx(i);
            try {
                const img = await generateImage(scenes[i].prompt.imagePrompt);
                if (img) {
                    updatedImages[scenes[i].id] = { ...img, sceneId: scenes[i].id, sceneLabel: `Scene ${i + 1}` };
                    setSceneImages({ ...updatedImages });
                }
            } catch (err: any) {
                toast.error(`Scene ${i + 1} 失败：${err.message}`);
            }
            // Small delay between requests
            if (i < scenes.length - 1) await new Promise(r => setTimeout(r, 1500));
        }
        setGeneratingSceneIdx(null);
        // Persist all to sessionStorage for video studio
        const b64Map: Record<string, string> = {};
        const mimeMap: Record<string, string> = {};
        Object.entries(updatedImages).forEach(([id, v]) => { b64Map[id] = v.data; mimeMap[id] = v.mimeType; });
        sessionStorage.setItem("scene_images_map", JSON.stringify({ b64: b64Map, mime: mimeMap }));
        toast.success("🎉 全部分镜图片生成完成！可前往视频工作室生成视频");
    };

    const hasScenes = scenes.length > 0;
    const allScenesGenerated = hasScenes && Object.keys(sceneImages).length === scenes.length;

    return (
        <div className="flex-1 p-6 lg:p-8 space-y-6 max-w-6xl">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <ImageIcon className="w-6 h-6 text-amber-400" />图片工作室
                </h1>
                <p className="text-muted-foreground mt-1">
                    使用 Banana AI 模型生成社交媒体图片 · 支持分镜批量生成
                </p>
            </motion.div>

            {/* Mode tabs */}
            <div className="flex gap-2">
                {[
                    { id: "free", label: "✏️ 自由创作", show: true },
                    { id: "storyboard", label: `🎬 分镜模式${scenes.length > 0 ? ` (${scenes.length}幕)` : ""}`, show: true },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => { }}
                        className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${tab.id === (hasScenes ? "storyboard" : "free")
                            ? "gradient-btn text-white border-transparent"
                            : "border-border/50 text-muted-foreground"
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Controls */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-2 space-y-4"
                >
                    {/* Product reference indicator */}
                    {productImageBase64 && (
                        <div className="glass-card p-3 flex items-center gap-3">
                            <img
                                src={`data:${productImageMime || "image/jpeg"};base64,${productImageBase64}`}
                                className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                                alt="产品参考"
                            />
                            <div>
                                <p className="text-xs text-teal-300 font-medium">✓ 产品参考图已载入</p>
                                <p className="text-xs text-muted-foreground">AI 将参考此图生成内容</p>
                            </div>
                        </div>
                    )}

                    {/* Free mode controls */}
                    <div className="glass-card p-5 space-y-4">
                        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">自由创作</h3>
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <label className="text-sm font-medium">图片描述</label>
                                {scenes.length > 0 && (
                                    <button
                                        onClick={() => setPrompt(scenes[0].prompt.imagePrompt)}
                                        className="text-xs text-violet-400 hover:underline"
                                    >
                                        填入Scene 1提示词
                                    </button>
                                )}
                            </div>
                            <Textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="描述图片内容，或填入AI生成的分镜提示词..."
                                rows={4}
                                className="bg-background/50 resize-none text-sm font-mono"
                            />
                        </div>

                        {/* Style */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">图片风格</label>
                            <div className="grid grid-cols-2 gap-2">
                                {STYLES.map((s) => (
                                    <button key={s.id} onClick={() => setStyle(s.id)}
                                        className={`p-2.5 rounded-xl text-left border transition-all ${style === s.id ? "border-violet-500/50 bg-violet-500/10" : "border-border/50 hover:border-violet-500/30"
                                            }`}
                                    >
                                        <p className={`text-xs font-medium ${style === s.id ? "text-violet-300" : ""}`}>{s.label}</p>
                                        <p className="text-xs text-muted-foreground mt-0.5">{s.desc}</p>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Camera device */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium">摄像风格</label>
                            <select
                                value={cameraDevice}
                                onChange={(e) => setCameraDevice(e.target.value)}
                                className="w-full px-3 py-2 rounded-lg bg-background/50 border border-border/50 text-sm outline-none focus:border-violet-500/50 transition-colors"
                            >
                                {CAMERA_DEVICES.map((d) => (
                                    <option key={d.id} value={d.id}>{d.label}</option>
                                ))}
                            </select>
                        </div>

                        <Button onClick={handleFreeGenerate} disabled={loading} className="w-full gradient-btn py-4 font-semibold">
                            {loading ? (
                                <span className="flex items-center gap-2"><Wand2 className="w-4 h-4 animate-pulse" />AI 绘图中...</span>
                            ) : (
                                <><Sparkles className="w-4 h-4 mr-2" />生成图片</>
                            )}
                        </Button>
                    </div>

                    {/* Storyboard mode */}
                    {hasScenes && (
                        <div className="glass-card p-5 space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                    <Film className="w-4 h-4" />分镜批量生成
                                </h3>
                                <Badge variant="secondary">{scenes.length} 幕</Badge>
                            </div>

                            <div className="space-y-2">
                                {scenes.map((scene, idx) => {
                                    const hasImg = !!sceneImages[scene.id];
                                    const isGenerating = generatingSceneIdx === idx;
                                    return (
                                        <div key={scene.id} className="flex items-center gap-2 p-2 rounded-lg bg-background/40 border border-border/20">
                                            <div className={`w-8 h-8 rounded-lg flex-shrink-0 overflow-hidden border ${hasImg ? "border-teal-500/30" : "border-border/30"}`}>
                                                {hasImg ? (
                                                    <img src={`data:${sceneImages[scene.id].mimeType};base64,${sceneImages[scene.id].data}`} className="w-full h-full object-cover" alt="" />
                                                ) : (
                                                    <div className="w-full h-full bg-background/50 flex items-center justify-center">
                                                        <span className="text-xs text-muted-foreground">{idx + 1}</span>
                                                    </div>
                                                )}
                                            </div>
                                            <p className="flex-1 text-xs text-muted-foreground line-clamp-1">{scene.visual}</p>
                                            <button
                                                onClick={() => handleSceneGenerate(scene, idx)}
                                                disabled={isGenerating || generatingSceneIdx !== null}
                                                className={`flex-shrink-0 px-2 py-1 rounded-lg text-xs font-medium transition-all ${hasImg
                                                    ? "text-teal-400 border border-teal-500/30 hover:bg-teal-500/10"
                                                    : "text-violet-400 border border-violet-500/30 hover:bg-violet-500/10"
                                                    } disabled:opacity-40`}
                                            >
                                                {isGenerating ? <RefreshCw className="w-3 h-3 animate-spin" /> : hasImg ? <Check className="w-3 h-3" /> : "生成"}
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>

                            <Button
                                onClick={handleGenerateAll}
                                disabled={generatingSceneIdx !== null}
                                variant="outline"
                                size="sm"
                                className="w-full gap-2"
                            >
                                <Layers className="w-4 h-4" />
                                {generatingSceneIdx !== null ? `生成中 Scene ${(generatingSceneIdx || 0) + 1}...` : "一键生成所有分镜"}
                            </Button>
                        </div>
                    )}
                </motion.div>

                {/* Result */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 }}
                    className="lg:col-span-3"
                >
                    <div className="glass-card p-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-sm">生成结果</h3>
                            {images.length > 1 && (
                                <div className="flex items-center gap-2">
                                    <button onClick={() => setActiveImageIndex(Math.max(0, activeImageIndex - 1))} disabled={activeImageIndex === 0} className="p-1 rounded hover:bg-background/50 disabled:opacity-30">
                                        <ChevronLeft className="w-4 h-4" />
                                    </button>
                                    <span className="text-xs text-muted-foreground">{activeImageIndex + 1} / {images.length}</span>
                                    <button onClick={() => setActiveImageIndex(Math.min(images.length - 1, activeImageIndex + 1))} disabled={activeImageIndex === images.length - 1} className="p-1 rounded hover:bg-background/50 disabled:opacity-30">
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                        </div>

                        {loading && (
                            <div className="flex flex-col items-center justify-center py-16 space-y-4">
                                <div className="flex gap-1.5">
                                    {[0, 1, 2, 3, 4].map(i => (
                                        <motion.div key={i} className="w-2.5 h-2.5 rounded-full bg-violet-400"
                                            animate={{ y: [0, -10, 0], opacity: [0.4, 1, 0.4] }}
                                            transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.12 }}
                                        />
                                    ))}
                                </div>
                                <p className="text-sm text-muted-foreground">AI Banana 模型绘图中（约 20-40 秒）...</p>
                            </div>
                        )}

                        <AnimatePresence mode="wait">
                            {!loading && images.length === 0 && Object.keys(sceneImages).length === 0 ? (
                                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="flex flex-col items-center justify-center py-16 text-center"
                                >
                                    <ImageIcon className="w-16 h-16 text-muted-foreground/20 mb-4" />
                                    <p className="text-muted-foreground text-sm">生成的图片将在这里展示</p>
                                    {hasScenes && (
                                        <p className="text-xs text-muted-foreground/60 mt-2">可以在左侧逐幕生成分镜图片</p>
                                    )}
                                </motion.div>
                            ) : (
                                <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                                    {/* Free-generate images */}
                                    {images.length > 0 && (
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-2">自由创作</p>
                                            <div className="result-image-wrapper rounded-xl overflow-hidden">
                                                <img
                                                    src={`data:${images[activeImageIndex].mimeType};base64,${images[activeImageIndex].data}`}
                                                    alt="生成图片"
                                                    className="w-full object-contain"
                                                />
                                            </div>
                                            <div className="flex gap-2 mt-2">
                                                <Button size="sm" className="flex-1 gradient-btn"
                                                    onClick={() => handleDownload(images[activeImageIndex].data, images[activeImageIndex].mimeType, `ai-image-${activeImageIndex + 1}`)}>
                                                    <Download className="w-4 h-4 mr-1" />下载
                                                </Button>
                                                <Button size="sm" variant="outline" onClick={handleFreeGenerate} disabled={loading}>
                                                    <RefreshCw className="w-4 h-4 mr-1" />重新生成
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Storyboard images */}
                                    {Object.keys(sceneImages).length > 0 && (
                                        <div>
                                            <div className="flex items-center justify-between mb-2">
                                                <p className="text-xs text-muted-foreground">分镜图片 ({Object.keys(sceneImages).length}幕)</p>
                                                <Link href="/dashboard/video-studio"
                                                    className="flex items-center gap-1 text-xs text-emerald-400 hover:underline font-medium">
                                                    <Video className="w-3 h-3" />生成视频
                                                </Link>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                {Object.values(sceneImages).map((img, i) => (
                                                    <div key={i} className="relative group">
                                                        <div className="result-image-wrapper rounded-lg overflow-hidden">
                                                            <img src={`data:${img.mimeType};base64,${img.data}`} alt={img.sceneLabel} className="w-full object-cover aspect-square" />
                                                        </div>
                                                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 rounded-lg">
                                                            <p className="text-xs text-white font-medium">{img.sceneLabel}</p>
                                                            <button
                                                                onClick={() => handleDownload(img.data, img.mimeType, img.sceneLabel || "scene")}
                                                                className="px-3 py-1 rounded-lg bg-white/20 text-white text-xs flex items-center gap-1 hover:bg-white/30"
                                                            >
                                                                <Download className="w-3 h-3" />下载
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                            <Link href="/dashboard/video-studio"
                                                className="mt-3 w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm font-medium hover:bg-emerald-500/20 transition-colors">
                                                <Video className="w-4 h-4" />
                                                前往视频工作室 — Veo 3 生成视频
                                            </Link>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}

function Badge({ variant, className, children }: any) {
    const base = "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium";
    const variants: Record<string, string> = {
        secondary: "bg-secondary text-secondary-foreground",
        outline: "border border-border",
    };
    return <span className={`${base} ${variants[variant] || ""} ${className || ""}`}>{children}</span>;
}
