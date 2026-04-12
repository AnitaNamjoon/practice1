"use client";

import { Upload, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";

interface TopNavProps {
    title: string;
    onUploadClick?: () => void;
    onMenuClick?: () => void;
}

export default function TopNav({ title, onUploadClick, onMenuClick }: TopNavProps) {
    return (
        <div className="flex items-center justify-between px-4 md:px-6 py-3.5 border-b border-slate-200 dark:border-white/[0.06] bg-white/80 dark:bg-[#0d1117]/80 backdrop-blur-md sticky top-0 z-10">
            <div className="flex items-center gap-3">
                <button
                    onClick={onMenuClick}
                    className="p-1.5 -ml-1 text-slate-500 dark:text-white/50 hover:bg-slate-100 dark:hover:bg-white/[0.05] rounded-lg lg:hidden"
                >
                    <Menu className="w-5 h-5" />
                </button>
                <h1 className="text-sm font-semibold text-slate-800 dark:text-white/80 capitalize">{title}</h1>
            </div>
            <div className="flex items-center gap-3">
                <ThemeToggle />

                {/* Upload */}
                <Button
                    size="sm"
                    onClick={onUploadClick}
                    className="h-8 px-3 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold gap-1.5 shadow-lg shadow-emerald-500/25 transition-all"
                >
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                </Button>
            </div>
        </div>
    );
}
