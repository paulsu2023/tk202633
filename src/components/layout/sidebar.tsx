"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
    LayoutDashboard,
    SearchCode,
    FileText,
    ImageIcon,
    Video,
    Settings,
    ShoppingBag,
    ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "控制台", exact: true },
    { href: "/dashboard/analyze", icon: SearchCode, label: "产品分析" },
    { href: "/dashboard/copywriting", icon: FileText, label: "文案工作室" },
    { href: "/dashboard/image-studio", icon: ImageIcon, label: "图片工作室" },
    { href: "/dashboard/video-studio", icon: Video, label: "视频工作室" },
    { href: "/dashboard/settings", icon: Settings, label: "设置" },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="hidden lg:flex flex-col w-60 min-h-screen border-r border-border/50 bg-sidebar">
            {/* Logo */}
            <div className="h-16 flex items-center gap-2.5 px-5 border-b border-border/50">
                <div className="w-8 h-8 rounded-lg gradient-btn flex items-center justify-center flex-shrink-0">
                    <ShoppingBag className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-base gradient-text">AI带货创作站</span>
            </div>

            {/* Nav */}
            <nav className="flex-1 p-3 space-y-1">
                {navItems.map((item) => {
                    const active = item.exact
                        ? pathname === item.href
                        : pathname.startsWith(item.href);
                    return (
                        <Link key={item.href} href={item.href}>
                            <motion.div
                                whileHover={{ x: 3 }}
                                whileTap={{ scale: 0.97 }}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group",
                                    active
                                        ? "gradient-btn text-white shadow-lg"
                                        : "text-muted-foreground hover:text-foreground hover:bg-accent"
                                )}
                            >
                                <item.icon className="w-4 h-4 flex-shrink-0" />
                                <span className="flex-1">{item.label}</span>
                                {active && <ChevronRight className="w-3 h-3 opacity-70" />}
                            </motion.div>
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom hint */}
            <div className="p-4 m-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
                <p className="text-xs text-violet-300 font-medium mb-1">💡 使用提示</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                    先进行产品分析，再生成文案和图片效果最佳
                </p>
            </div>
        </aside>
    );
}
