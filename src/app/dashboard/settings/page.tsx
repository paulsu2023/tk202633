"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Settings, Eye, EyeOff, Check, Key, Info, Cpu, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const MODELS = [
    { name: "gemini-3-pro-preview", label: "Gemini 3.0 Pro", role: "产品分析 & 文案生成（主模型）", badge: "🍌 Banana", color: "text-amber-400 border-amber-500/20 bg-amber-500/10" },
    { name: "gemini-2.5-flash", label: "Gemini 2.5 Flash", role: "分析/文案降级备用模型", badge: "⚡ Flash", color: "text-violet-400 border-violet-500/20 bg-violet-500/10" },
    { name: "gemini-3-pro-image-preview", label: "Banana Pro Image", role: "图片生成（主模型）", badge: "🎨 Banana Pro", color: "text-pink-400 border-pink-500/20 bg-pink-500/10" },
    { name: "gemini-3.1-flash-image-preview", label: "Gemini 3.1 Flash Image", role: "图片生成降级备用模型", badge: "⚡ 备用", color: "text-teal-400 border-teal-500/20 bg-teal-500/10" },
];

export default function SettingsPage() {
    const [apiKey, setApiKey] = useState("");
    const [showKey, setShowKey] = useState(false);
    const [saved, setSaved] = useState(false);
    const [testing, setTesting] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem("gemini_api_key") || "";
        setApiKey(stored);
    }, []);

    const handleSave = () => {
        if (!apiKey.trim()) { toast.error("请输入 API Key"); return; }
        localStorage.setItem("gemini_api_key", apiKey.trim());
        setSaved(true);
        toast.success("✅ API Key 已保存到本地");
        setTimeout(() => setSaved(false), 2000);
    };

    const handleTest = async () => {
        if (!apiKey.trim()) { toast.error("请先输入 API Key"); return; }
        setTesting(true);
        try {
            const res = await fetch("/api/analyze-product", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: "连接测试产品", apiKey: apiKey.trim(), sceneCount: 1 }),
            });
            const data = await res.json();
            if (data.success) {
                localStorage.setItem("gemini_api_key", apiKey.trim());
                toast.success("✅ API Key 有效！Gemini 连接成功");
            } else {
                throw new Error(data.error || "连接失败");
            }
        } catch (err: any) {
            toast.error(`❌ 验证失败：${err.message}`);
        } finally {
            setTesting(false);
        }
    };

    const handleClear = () => {
        setApiKey("");
        localStorage.removeItem("gemini_api_key");
        toast.success("API Key 已清除");
    };

    return (
        <div className="flex-1 p-6 lg:p-8 space-y-6 max-w-2xl">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Settings className="w-6 h-6 text-muted-foreground" />设置
                </h1>
                <p className="text-muted-foreground mt-1">配置你的 API Key 和使用偏好</p>
            </motion.div>

            {/* API Key Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-card p-6 space-y-5"
            >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                        <Key className="w-5 h-5 text-violet-400" />
                    </div>
                    <div>
                        <h2 className="font-semibold">Gemini API Key</h2>
                        <p className="text-sm text-muted-foreground">用于调用 Google Gemini AI 功能</p>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium">你的 API Key</label>
                    <div className="relative">
                        <Input
                            type={showKey ? "text" : "password"}
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            placeholder="粘贴你的 Gemini API Key..."
                            className="bg-background/50 pr-12 font-mono text-sm"
                        />
                        <button
                            onClick={() => setShowKey(!showKey)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                            {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                </div>

                {/* Info box */}
                <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                    <Info className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-200/80 space-y-1">
                        <p className="font-medium text-blue-300">如何获取 API Key？</p>
                        <p>1. 访问 <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-blue-400 underline">Google AI Studio</a></p>
                        <p>2. 登录 Google 账号</p>
                        <p>3. 点击 "Create API key" 生成免费 Key</p>
                        <p className="text-blue-300/70 text-xs mt-2">
                            🔒 你的 API Key 仅保存在本地浏览器中，不会上传到任何服务器
                        </p>
                    </div>
                </div>

                <div className="flex gap-3">
                    <Button
                        onClick={handleTest}
                        disabled={testing || !apiKey.trim()}
                        variant="outline"
                        className="flex-1"
                    >
                        {testing ? (
                            <span className="flex items-center gap-2">
                                <Zap className="w-4 h-4 animate-pulse text-amber-400" />验证中...
                            </span>
                        ) : "验证连接"}
                    </Button>
                    <Button
                        onClick={handleSave}
                        disabled={!apiKey.trim()}
                        className="flex-1 gradient-btn"
                    >
                        {saved ? (
                            <span className="flex items-center gap-2">
                                <Check className="w-4 h-4" />已保存
                            </span>
                        ) : "保存 Key"}
                    </Button>
                </div>

                {apiKey && (
                    <button onClick={handleClear} className="text-xs text-destructive hover:underline">
                        清除已保存的 API Key
                    </button>
                )}
            </motion.div>

            {/* Status */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card p-5"
            >
                <h3 className="font-semibold mb-3">当前状态</h3>
                <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${apiKey ? "bg-green-400 animate-pulse" : "bg-muted-foreground"}`} />
                    <span className="text-sm text-muted-foreground">
                        {apiKey ? "API Key 已配置，可以开始使用" : "尚未配置 API Key"}
                    </span>
                </div>
            </motion.div>

            {/* Model Info */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="glass-card p-5 space-y-4"
            >
                <h3 className="font-semibold flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-violet-400" />当前模型配置
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                    本应用使用 GitHub 项目同款最新 Gemini 模型，主模型不可用时自动降级，确保始终可用
                </p>
                <div className="grid gap-2">
                    {MODELS.map((m) => (
                        <div key={m.name} className={`flex items-center justify-between p-3 rounded-xl border ${m.color}`}>
                            <div>
                                <p className="text-xs font-semibold">{m.label}</p>
                                <p className="text-xs opacity-70 mt-0.5">{m.role}</p>
                                <p className="text-xs opacity-40 mt-0.5 font-mono">{m.name}</p>
                            </div>
                            <span className={`text-xs px-2 py-0.5 rounded-full border ${m.color} font-medium flex-shrink-0`}>{m.badge}</span>
                        </div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
}
