"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { SearchCode, FileText, ImageIcon, Video, ArrowRight, Sparkles } from "lucide-react";

const quickActions = [
    {
        href: "/dashboard/analyze",
        icon: SearchCode,
        label: "产品分析",
        desc: "上传产品信息，AI 提取卖点",
        gradient: "from-violet-500 to-indigo-500",
        delay: 0.1,
    },
    {
        href: "/dashboard/copywriting",
        icon: FileText,
        label: "文案工作室",
        desc: "生成多平台推广文案",
        gradient: "from-pink-500 to-rose-500",
        delay: 0.15,
    },
    {
        href: "/dashboard/image-studio",
        icon: ImageIcon,
        label: "图片工作室",
        desc: "生成社交媒体爆款图片",
        gradient: "from-amber-500 to-orange-500",
        delay: 0.2,
    },
    {
        href: "/dashboard/video-studio",
        icon: Video,
        label: "视频工作室",
        desc: "图片转短视频内容",
        gradient: "from-emerald-500 to-teal-500",
        delay: 0.25,
    },
];

export default function DashboardPage() {
    return (
        <div className="flex-1 p-6 lg:p-8 space-y-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-violet-400" />
                    控制台
                </h1>
                <p className="text-muted-foreground mt-1">选择工具，开始创作你的带货内容</p>
            </motion.div>

            {/* Quick start banner */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 }}
                className="relative overflow-hidden rounded-2xl p-6 sm:p-8"
                style={{ background: "linear-gradient(135deg, oklch(0.25 0.12 280), oklch(0.2 0.08 260))" }}
            >
                <div className="absolute right-0 top-0 w-64 h-full opacity-10">
                    <div className="w-full h-full bg-gradient-to-l from-violet-400 to-transparent" />
                </div>
                <div className="relative">
                    <p className="text-violet-300 text-sm font-medium mb-2">🚀 推荐工作流</p>
                    <h2 className="text-xl sm:text-2xl font-bold text-white mb-3">
                        从产品信息到完整内容套装
                    </h2>
                    <p className="text-violet-200/80 text-sm mb-5 max-w-lg">
                        先做产品分析 → 生成推广文案 → 制作分享图片 → 转化为短视频，全程 AI 辅助
                    </p>
                    <Link
                        href="/dashboard/analyze"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-medium transition-colors border border-white/20"
                    >
                        立即开始产品分析
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </motion.div>

            {/* Quick actions grid */}
            <div>
                <h2 className="text-lg font-semibold mb-4">快速入口</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {quickActions.map((action) => (
                        <motion.div
                            key={action.href}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, delay: action.delay }}
                            whileHover={{ scale: 1.03, y: -3 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <Link href={action.href} className="block h-full">
                                <div className="glass-card p-5 h-full group hover:border-violet-500/30 transition-colors cursor-pointer">
                                    <div
                                        className={`inline-flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br ${action.gradient} mb-4`}
                                    >
                                        <action.icon className="w-5 h-5 text-white" />
                                    </div>
                                    <h3 className="font-semibold mb-1 group-hover:text-violet-300 transition-colors">
                                        {action.label}
                                    </h3>
                                    <p className="text-sm text-muted-foreground leading-relaxed">{action.desc}</p>
                                    <div className="mt-4 flex items-center gap-1 text-xs text-violet-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                        进入工作台 <ArrowRight className="w-3 h-3" />
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Tips */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="glass-card p-5"
            >
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <span className="text-amber-400">💡</span> 使用小贴士
                </h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                        <span className="text-violet-400 mt-0.5">•</span>
                        在<Link href="/dashboard/settings" className="text-violet-400 hover:underline">设置</Link>中配置你的 Gemini API Key，即可开始使用所有功能
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="text-violet-400 mt-0.5">•</span>
                        上传产品图片时，AI 会更精准地识别产品特征并生成更好的内容
                    </li>
                    <li className="flex items-start gap-2">
                        <span className="text-violet-400 mt-0.5">•</span>
                        产品分析完成后，直接跳转到文案或图片工作室可自动填充产品信息
                    </li>
                </ul>
            </motion.div>
        </div>
    );
}
