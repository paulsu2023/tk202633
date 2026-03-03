"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles,
  Zap,
  ImageIcon,
  Video,
  ArrowRight,
  ShoppingBag,
  FileText,
  Star,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Zap,
    title: "AI 多模态产品分析",
    desc: "上传产品图片和信息，Gemini Flash 深度识别品类、提取核心卖点、分析目标人群",
    gradient: "from-violet-500 to-indigo-500",
    delay: 0.1,
  },
  {
    icon: FileText,
    title: "多平台文案一键生成",
    desc: "自动生成小红书、TikTok、Instagram、朋友圈等各平台专属推广文案",
    gradient: "from-pink-500 to-rose-500",
    delay: 0.2,
  },
  {
    icon: ImageIcon,
    title: "爆款社交媒体图片",
    desc: "调用 Banana 图像模型，将产品信息转化为精美的社交媒体分享图、海报",
    gradient: "from-amber-500 to-orange-500",
    delay: 0.3,
  },
  {
    icon: Video,
    title: "图片一键转视频",
    desc: "将生成的图片转化为动态短视频，直接用于 TikTok、抖音等视频平台",
    gradient: "from-emerald-500 to-teal-500",
    delay: 0.4,
  },
];

const workflow = [
  { step: "01", label: "输入产品信息", desc: "粘贴电商产品链接或标题、描述，上传产品图片" },
  { step: "02", label: "AI 智能分析", desc: "Gemini 多模态分析产品特征、卖点和推广策略" },
  { step: "03", label: "生成推广内容", desc: "自动输出文案、社交媒体图片、短视频素材" },
  { step: "04", label: "一键下载发布", desc: "直接下载素材，发布到各大内容平台引爆流量" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background grid-bg overflow-x-hidden">
      {/* ── Nav ── */}
      <nav className="sticky top-0 z-50 border-b border-border/50 backdrop-blur-xl bg-background/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-btn flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg gradient-text">AI带货创作站</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                控制台
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="sm" className="gradient-btn">
                立即开始
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative pt-24 pb-20 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        {/* Glow orbs */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-violet-600/10 blur-3xl pointer-events-none" />
        <div className="absolute top-40 left-1/4 w-64 h-64 rounded-full bg-pink-600/8 blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-1/4 w-64 h-64 rounded-full bg-indigo-600/8 blur-3xl pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            由 Google Gemini 强力驱动
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
            <span className="text-foreground">上传产品信息</span>
            <br />
            <span className="gradient-text">AI 帮你做带货内容</span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            输入电商产品标题、描述、图片，AI 自动分析卖点、生成多平台文案、
            制作精美社交媒体图片和短视频 — 带货内容 <strong className="text-foreground">一站搞定</strong>
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/dashboard">
              <Button size="lg" className="gradient-btn px-8 py-6 text-base font-semibold glow-purple">
                <Sparkles className="w-5 h-5 mr-2" />
                免费开始创作
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" variant="outline" className="px-8 py-6 text-base">
                查看示例效果
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>

          {/* Social proof */}
          <div className="mt-10 flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="ml-1">深受带货博主喜爱</span>
            </div>
            <span className="text-border">|</span>
            <span>🚀 30秒生成完整内容套装</span>
          </div>
        </motion.div>
      </section>

      {/* ── Features ── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              带货内容创作的<span className="gradient-text">全套 AI 工具</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              从产品分析到内容发布，覆盖带货内容创作的每一个环节
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((f) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: f.delay }}
                whileHover={{ scale: 1.02, y: -4 }}
                className="glass-card p-6 cursor-default relative overflow-hidden group"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${f.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${f.gradient} mb-4`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Workflow ── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card/30">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              <span className="gradient-text">4 步</span>完成一套带货内容
            </h2>
            <p className="text-muted-foreground text-lg">最快 30 秒，从产品信息到完整内容套装</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {workflow.map((w, i) => (
              <motion.div
                key={w.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="w-14 h-14 rounded-2xl gradient-btn flex items-center justify-center mx-auto mb-4 text-white font-bold text-lg glow-purple">
                  {w.step}
                </div>
                <h3 className="font-semibold mb-2">{w.label}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{w.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-violet-900/10 to-transparent pointer-events-none" />
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative max-w-2xl mx-auto"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            准备好让 AI 帮你<br />
            <span className="gradient-text">打爆带货流量</span>？
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            只需准备好你的 Gemini API Key，其余的交给 AI
          </p>
          <Link href="/dashboard">
            <Button size="lg" className="gradient-btn px-10 py-6 text-base font-semibold glow-purple">
              <Sparkles className="w-5 h-5 mr-2" />
              免费开始 — 带上你的 API Key
            </Button>
          </Link>
        </motion.div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border/50 py-8 px-4 text-center text-sm text-muted-foreground">
        <p>© 2026 AI带货创作站 · 由 Google Gemini 驱动 · 用 ❤️ 为内容创作者打造</p>
      </footer>
    </div>
  );
}
