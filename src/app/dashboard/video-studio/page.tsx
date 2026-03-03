"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
    Video, Film, Sparkles, Download, RefreshCw, Play,
    Wand2, Clock, ChevronRight, ImageIcon, Zap, Check,
    AlertTriangle, Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface SceneDraft {
    id: string;
    visual: string;
    visual_en: string;
    action: string;
    prompt: { imagePrompt: string };
}

interface GeneratedVideo {
    sceneId: string;
    sceneLabel: string;
    videoUri?: string;
    videoBase64?: string;
    status: "pending" | "generating" | "done" | "error";
    error?: string;
    modelUsed?: string;
}

const ASPECT_RATIOS = [
    { value: "9:16", label: "9:16 竖屏", desc: "TikTok / Reels / Shorts" },
    { value: "16:9", label: "16:9 横屏", desc: "YouTube / 桌面端" },
    { value: "1:1", label: "1:1 方形", desc: "Instagram 广场格" },
] as const;

export default function VideoStudioPage() {
    const [scenes, setScenes] = useState<SceneDraft[]>([]);
    const [sceneImages, setSceneImages] = useState<Record<string, string>>({}); // sceneId → base64
    const [sceneImageMimes, setSceneImageMimes] = useState<Record<string, string>>({});
    const [aspectRatio, setAspectRatio] = useState<"9:16" | "16:9" | "1:1">("9:16");
    const [videos, setVideos] = useState<Record<string, GeneratedVideo>>({});
    const [generatingId, setGeneratingId] = useState<string | null>(null);
    const [playingId, setPlayingId] = useState<string | null>(null);

    useEffect(() => {
        // Load scenes from previous analysis
        const saved = sessionStorage.getItem("product_analysis_v2");
        if (saved) {
            try {
                const data = JSON.parse(saved);
                if (data.scenes?.length) setScenes(data.scenes);
            } catch { }
        }
        // Load scene images from image studio
        const imgMap = sessionStorage.getItem("scene_images_map");
        if (imgMap) {
            try {
                const parsed = JSON.parse(imgMap);
                setSceneImages(parsed.b64 || {});
                setSceneImageMimes(parsed.mime || {});
            } catch { }
        }
    }, []);

    const getApiKey = () => localStorage.getItem("gemini_api_key") || "";

    const handleFileUpload = (sceneId: string, file: File) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const full = e.target?.result as string;
            const b64 = full.split(",")[1];
            setSceneImages(prev => ({ ...prev, [sceneId]: b64 }));
            setSceneImageMimes(prev => ({ ...prev, [sceneId]: file.type }));
            toast.success("图片已载入");
        };
        reader.readAsDataURL(file);
    };

    const generateVideo = async (scene: SceneDraft, idx: number) => {
        const apiKey = getApiKey();
        if (!apiKey) { toast.error('请先在"设置"中配置 API Key'); return; }

        const imgB64 = sceneImages[scene.id];
        if (!imgB64) {
            toast.error(`Scene ${idx + 1} 需要先上传或生成分镜图片`);
            return;
        }

        setGeneratingId(scene.id);
        setVideos(prev => ({
            ...prev,
            [scene.id]: { sceneId: scene.id, sceneLabel: `Scene ${idx + 1}`, status: "generating" }
        }));

        toast.info(`🎬 Scene ${idx + 1} 视频生成中，Veo 通常需要 1-3 分钟...`);

        try {
            const res = await fetch("/api/generate-video", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    imageBase64: imgB64,
                    imageMimeType: sceneImageMimes[scene.id] || "image/jpeg",
                    prompt: scene.prompt.imagePrompt,
                    sceneLabel: `Scene ${idx + 1}`,
                    aspectRatio,
                    apiKey,
                }),
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);

            setVideos(prev => ({
                ...prev,
                [scene.id]: {
                    sceneId: scene.id,
                    sceneLabel: `Scene ${idx + 1}`,
                    status: "done",
                    videoUri: data.videoUri,
                    videoBase64: data.videoBase64,
                    modelUsed: data.modelUsed,
                }
            }));
            toast.success(`✨ Scene ${idx + 1} 视频生成完成！使用模型：${data.modelUsed}`);
        } catch (err: any) {
            setVideos(prev => ({
                ...prev,
                [scene.id]: { sceneId: scene.id, sceneLabel: `Scene ${idx + 1}`, status: "error", error: err.message }
            }));
            toast.error(`Scene ${idx + 1} 生成失败：${err.message}`);
        } finally {
            setGeneratingId(null);
        }
    };

    const handleDownload = (videoData: GeneratedVideo) => {
        if (videoData.videoBase64) {
            const link = document.createElement("a");
            link.href = `data:video/mp4;base64,${videoData.videoBase64}`;
            link.download = `${videoData.sceneLabel}.mp4`;
            link.click();
        } else if (videoData.videoUri) {
            window.open(videoData.videoUri, "_blank");
        }
        toast.success("视频已下载");
    };

    const doneCount = Object.values(videos).filter(v => v.status === "done").length;

    return (
        <div className="flex-1 p-6 lg:p-8 space-y-6 max-w-6xl">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Video className="w-6 h-6 text-emerald-400" />视频工作室
                </h1>
                <p className="text-muted-foreground mt-1">
                    基于分镜图片，使用 <span className="text-emerald-400 font-semibold">Veo 3</span> 生成 6 秒高质量短视频
                </p>
            </motion.div>

            {/* Veo Info Banner */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
                className="glass-card p-4 border-emerald-500/20 bg-emerald-500/5">
                <div className="flex items-start gap-3">
                    <Zap className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-semibold text-emerald-300">Google Veo 3 — 世界最先进视频生成模型</p>
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                            每个分镜图→6秒高清视频 · 支持 9:16/16:9/1:1 · 保持人物和产品一致性 · 需要 1-3 分钟/幕
                        </p>
                    </div>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Left controls */}
                <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
                    className="lg:col-span-2 space-y-4">

                    {/* Aspect ratio */}
                    <div className="glass-card p-5 space-y-3">
                        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">视频比例</h3>
                        <div className="space-y-2">
                            {ASPECT_RATIOS.map(r => (
                                <button key={r.value} onClick={() => setAspectRatio(r.value as any)}
                                    className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${aspectRatio === r.value
                                            ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-300"
                                            : "border-border/50 hover:border-emerald-500/30 text-muted-foreground"
                                        }`}>
                                    <span className="text-sm font-medium">{r.label}</span>
                                    <span className="text-xs opacity-60">{r.desc}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Scene thumbnail list */}
                    {scenes.length > 0 && (
                        <div className="glass-card p-5 space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                    <Film className="w-4 h-4" />分镜列表
                                </h3>
                                <span className="text-xs text-emerald-400">{doneCount}/{scenes.length} 完成</span>
                            </div>
                            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                {scenes.map((scene, idx) => {
                                    const vid = videos[scene.id];
                                    const hasImage = !!sceneImages[scene.id];
                                    const isGenerating = generatingId === scene.id;
                                    return (
                                        <div key={scene.id}
                                            className="flex items-center gap-2.5 p-2.5 rounded-xl bg-background/40 border border-border/20">
                                            {/* Thumbnail */}
                                            <div className="w-12 h-16 rounded-lg overflow-hidden flex-shrink-0 border border-border/30 bg-background/50">
                                                {hasImage ? (
                                                    <img src={`data:${sceneImageMimes[scene.id] || "image/jpeg"};base64,${sceneImages[scene.id]}`}
                                                        className="w-full h-full object-cover" alt="" />
                                                ) : (
                                                    <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer group">
                                                        <ImageIcon className="w-4 h-4 text-muted-foreground/40 group-hover:text-violet-400 transition-colors" />
                                                        <span className="text-[9px] text-muted-foreground/40 mt-0.5">上传</span>
                                                        <input type="file" accept="image/*" className="hidden"
                                                            onChange={e => e.target.files?.[0] && handleFileUpload(scene.id, e.target.files[0])} />
                                                    </label>
                                                )}
                                            </div>
                                            {/* Info */}
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-medium">Scene {idx + 1}</p>
                                                <p className="text-xs text-muted-foreground line-clamp-2 leading-tight">{scene.visual}</p>
                                                {vid?.status === "done" && (
                                                    <p className="text-xs text-emerald-400 mt-0.5 flex items-center gap-1">
                                                        <Check className="w-3 h-3" />已生成
                                                    </p>
                                                )}
                                                {vid?.status === "error" && (
                                                    <p className="text-xs text-red-400 mt-0.5 flex items-center gap-1">
                                                        <AlertTriangle className="w-3 h-3" />失败
                                                    </p>
                                                )}
                                            </div>
                                            {/* Action */}
                                            <button
                                                onClick={() => generateVideo(scene, idx)}
                                                disabled={!hasImage || isGenerating || generatingId !== null}
                                                className={`flex-shrink-0 p-2 rounded-lg transition-all disabled:opacity-30 ${vid?.status === "done"
                                                        ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                                                        : "bg-violet-500/10 border border-violet-500/30 text-violet-400 hover:bg-violet-500/20"
                                                    }`}
                                            >
                                                {isGenerating
                                                    ? <RefreshCw className="w-4 h-4 animate-spin" />
                                                    : vid?.status === "done"
                                                        ? <Play className="w-4 h-4" />
                                                        : <Wand2 className="w-4 h-4" />
                                                }
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Time estimate */}
                            <div className="flex items-center gap-2 text-xs text-muted-foreground/60 pt-1">
                                <Clock className="w-3 h-3" />
                                预计总时长：约 {scenes.length * 2}–{scenes.length * 3} 分钟（逐幕生成）
                            </div>
                        </div>
                    )}

                    {scenes.length === 0 && (
                        <div className="glass-card p-6 text-center space-y-2">
                            <Film className="w-10 h-10 text-muted-foreground/20 mx-auto" />
                            <p className="text-sm text-muted-foreground">暂无分镜数据</p>
                            <p className="text-xs text-muted-foreground/60">请先在「产品分析」页完成 AI 分析</p>
                            <a href="/dashboard/analyze"
                                className="inline-flex items-center gap-1 text-xs text-violet-400 hover:underline mt-1">
                                前往产品分析 <ChevronRight className="w-3 h-3" />
                            </a>
                        </div>
                    )}
                </motion.div>

                {/* Right: Video results */}
                <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
                    className="lg:col-span-3">
                    <div className="glass-card p-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-sm flex items-center gap-2">
                                <Layers className="w-4 h-4 text-emerald-400" />生成结果
                            </h3>
                            {doneCount > 0 && (
                                <span className="text-xs text-emerald-400 font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                    {doneCount} 个视频就绪
                                </span>
                            )}
                        </div>

                        <AnimatePresence mode="popLayout">
                            {Object.values(videos).length === 0 ? (
                                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                    className="flex flex-col items-center justify-center py-20 text-center">
                                    <div className="w-20 h-20 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4">
                                        <Video className="w-10 h-10 text-emerald-400/50" />
                                    </div>
                                    <p className="text-muted-foreground text-sm">生成的视频将在这里展示</p>
                                    <p className="text-xs text-muted-foreground/50 mt-1">
                                        在左侧选择分镜，点击生成按钮
                                    </p>
                                </motion.div>
                            ) : (
                                <motion.div key="results" className="grid grid-cols-2 gap-3">
                                    {Object.values(videos).map((vid, i) => (
                                        <motion.div key={vid.sceneId}
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: i * 0.05 }}
                                            className="relative rounded-xl overflow-hidden border border-border/30 bg-background/50"
                                            style={{ aspectRatio: aspectRatio === "9:16" ? "9/16" : aspectRatio === "16:9" ? "16/9" : "1/1" }}
                                        >
                                            {/* Generating state */}
                                            {vid.status === "generating" && (
                                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/80">
                                                    <div className="flex gap-1">
                                                        {[0, 1, 2, 3].map(i => (
                                                            <motion.div key={i} className="w-2 h-2 rounded-full bg-emerald-400"
                                                                animate={{ y: [0, -8, 0], opacity: [0.4, 1, 0.4] }}
                                                                transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                                                            />
                                                        ))}
                                                    </div>
                                                    <p className="text-xs text-emerald-300 font-medium">{vid.sceneLabel}</p>
                                                    <p className="text-xs text-muted-foreground">Veo 生成中...</p>
                                                </div>
                                            )}
                                            {/* Error state */}
                                            {vid.status === "error" && (
                                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-red-500/5 p-3">
                                                    <AlertTriangle className="w-6 h-6 text-red-400" />
                                                    <p className="text-xs text-red-300 font-medium">{vid.sceneLabel}</p>
                                                    <p className="text-xs text-red-400/70 text-center leading-relaxed line-clamp-3">{vid.error}</p>
                                                </div>
                                            )}
                                            {/* Done state */}
                                            {vid.status === "done" && (
                                                <>
                                                    {vid.videoBase64 ? (
                                                        <video
                                                            className="w-full h-full object-cover"
                                                            src={`data:video/mp4;base64,${vid.videoBase64}`}
                                                            autoPlay loop muted playsInline
                                                        />
                                                    ) : vid.videoUri ? (
                                                        <video
                                                            className="w-full h-full object-cover"
                                                            src={vid.videoUri}
                                                            autoPlay loop muted playsInline
                                                        />
                                                    ) : (
                                                        <div className="absolute inset-0 flex items-center justify-center">
                                                            <Check className="w-8 h-8 text-emerald-400" />
                                                        </div>
                                                    )}
                                                    {/* Overlay controls */}
                                                    <div className="absolute inset-0 bg-black/0 hover:bg-black/50 transition-colors flex flex-col items-center justify-end p-2 opacity-0 hover:opacity-100">
                                                        <p className="text-white text-xs font-medium mb-1.5">{vid.sceneLabel}</p>
                                                        {vid.modelUsed && (
                                                            <p className="text-white/60 text-[10px] mb-2">{vid.modelUsed}</p>
                                                        )}
                                                        <Button size="sm" onClick={() => handleDownload(vid)}
                                                            className="gradient-btn text-xs py-1 px-3 gap-1">
                                                            <Download className="w-3 h-3" />下载
                                                        </Button>
                                                    </div>
                                                </>
                                            )}
                                            {/* Scene badge */}
                                            {vid.status === "done" && (
                                                <div className="absolute top-1.5 left-1.5">
                                                    <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-500/80 text-white font-medium">
                                                        {vid.sceneLabel}
                                                    </span>
                                                </div>
                                            )}
                                        </motion.div>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
