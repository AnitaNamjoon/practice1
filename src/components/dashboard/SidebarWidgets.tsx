"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useMemo } from "react";
import { CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress, ProgressTrack, ProgressIndicator } from "@/components/ui/progress";

export default function SidebarWidgets() {
    const files = useQuery(api.files.getFiles);

    const stats = useMemo(() => {
        if (!files) return null;
        const total = files.length;
        const completed = files.filter((f) => f.transcriptionStatus === "completed").length;
        const pending = files.filter(
            (f) => !f.transcriptionStatus || f.transcriptionStatus === "pending"
        ).length;
        const failed = files.filter((f) => f.transcriptionStatus === "failed").length;
        return {
            total,
            completedPct: total > 0 ? Math.round((completed / total) * 100) : 0,
            pendingPct: total > 0 ? Math.round((pending / total) * 100) : 0,
            failedPct: total > 0 ? Math.round((failed / total) * 100) : 0,
            completed,
            pending,
            failed,
        };
    }, [files]);

    return (
        <div className="w-full h-fit flex flex-col gap-4">
            {/* Transcription Breakdown */}
            <Card className="bg-white dark:bg-[#161b22] border-slate-200 dark:border-white/[0.06] shadow-sm dark:shadow-none">
                <CardHeader className="p-4 pb-0">
                    <CardTitle className="text-sm font-semibold text-slate-800 dark:text-white">Transcription Status</CardTitle>
                    <CardDescription className="text-[10px] text-slate-500 dark:text-white/40 mt-0.5">All files · this session</CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-4">
                    {files === undefined ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="h-6 bg-slate-100 dark:bg-white/[0.04] rounded animate-pulse" />
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {[
                                { label: "Transcribed", pct: stats?.completedPct ?? 0, count: stats?.completed ?? 0, color: "bg-emerald-500" },
                                { label: "Pending", pct: stats?.pendingPct ?? 0, count: stats?.pending ?? 0, color: "bg-amber-500" },
                                { label: "Failed", pct: stats?.failedPct ?? 0, count: stats?.failed ?? 0, color: "bg-red-500" },
                            ].map((item) => (
                                <div key={item.label}>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <span className="text-xs text-slate-600 dark:text-white/60">{item.label}</span>
                                        <span className="text-xs font-semibold text-slate-800 dark:text-white/80">
                                            {item.count} <span className="text-slate-400 dark:text-white/30 text-[10px]">({item.pct}%)</span>
                                        </span>
                                    </div>
                                    <Progress value={item.pct} className="h-1.5 flex-col items-start gap-0">
                                        <ProgressTrack className="h-1.5 w-full bg-slate-100 dark:bg-white/[0.06]">
                                            <ProgressIndicator className={cn("h-full transition-all", item.color)} />
                                        </ProgressTrack>
                                    </Progress>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Pipeline Status */}
            <Card className="bg-white dark:bg-[#161b22] border-slate-200 dark:border-white/[0.06] shadow-sm dark:shadow-none">
                <CardHeader className="p-4 pb-0">
                    <CardTitle className="text-sm font-semibold text-slate-800 dark:text-white">Pipeline</CardTitle>
                    <CardDescription className="text-[10px] text-slate-500 dark:text-white/40 mt-0.5">Upload → Transcribe → Analyze</CardDescription>
                </CardHeader>
                <CardContent className="p-4 pt-4">
                    <div className="space-y-2">
                        {[
                            {
                                icon: CheckCircle2,
                                label: "Upload",
                                desc: "UploadThing · up to 64MB",
                                ok: true,
                                iconColor: "text-emerald-500 dark:text-emerald-400",
                            },
                            {
                                icon: CheckCircle2,
                                label: "Transcription",
                                desc: "AssemblyAI · 4 languages",
                                ok: true,
                                iconColor: "text-emerald-500 dark:text-emerald-400",
                            },
                            {
                                icon: CheckCircle2,
                                label: "AI Analysis",
                                desc: "Gemini · sentiment & themes",
                                ok: true,
                                iconColor: "text-emerald-500 dark:text-emerald-400",
                            },
                        ].map((step) => (
                            <div
                                key={step.label}
                                className="flex items-center gap-2.5 bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.04] rounded-lg px-3 py-2"
                            >
                                <step.icon className={cn("w-3.5 h-3.5 flex-shrink-0", step.iconColor)} />
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-slate-800 dark:text-white">{step.label}</p>
                                    <p className="text-[10px] text-slate-500 dark:text-white/35 leading-tight">{step.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
