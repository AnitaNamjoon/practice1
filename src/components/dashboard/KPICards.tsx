"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useMemo } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function KPICard({
    label,
    value,
    suffix,
    trend,
    trendUp,
    accentColor,
    dotColor,
    loading,
}: {
    label: string;
    value: string | number;
    suffix?: string;
    trend: string;
    trendUp?: boolean;
    accentColor: string;
    dotColor: string;
    loading?: boolean;
}) {
    return (
        <Card className="bg-white dark:bg-[#161b22] border-slate-200 dark:border-white/[0.06] shadow-sm dark:shadow-none overflow-hidden group transition-all hover:border-slate-300 dark:hover:border-white/10">
            <CardHeader className="p-5 pb-0 flex flex-row items-center gap-2 space-y-0">
                <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", dotColor)} />
                <CardTitle className="text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-white/40">
                    {label}
                </CardTitle>
            </CardHeader>
            <CardContent className="p-5 pt-3">
                {loading ? (
                    <div className="h-9 w-20 bg-slate-100 dark:bg-white/[0.06] rounded animate-pulse mb-2" />
                ) : (
                    <div className="flex items-end gap-1 mb-2">
                        <span className={cn("text-4xl font-bold leading-none", accentColor)}>{value}</span>
                        {suffix && (
                            <span className="text-lg font-bold text-slate-400 dark:text-white/30 mb-0.5">{suffix}</span>
                        )}
                    </div>
                )}
                <div className="flex items-center gap-1.5">
                    {trendUp !== undefined &&
                        (trendUp ? (
                            <TrendingUp className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
                        ) : (
                            <TrendingDown className="w-3 h-3 text-orange-500 dark:text-orange-400" />
                        ))}
                    <span
                        className={cn(
                            "text-xs font-medium",
                            trendUp ? "text-emerald-600 dark:text-emerald-400" : trendUp === false ? "text-orange-600 dark:text-orange-400" : "text-slate-500 dark:text-white/40"
                        )}
                    >
                        {trend}
                    </span>
                </div>
            </CardContent>
        </Card>
    );
}

export default function KPICards() {
    const files = useQuery(api.files.getFiles);
    const loading = files === undefined;

    const stats = useMemo(() => {
        if (!files) return null;
        const total = files.length;
        const completed = files.filter((f) => f.transcriptionStatus === "completed").length;
        const pending = files.filter(
            (f) => f.transcriptionStatus === "pending" || !f.transcriptionStatus
        ).length;
        const failed = files.filter((f) => f.transcriptionStatus === "failed").length;
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

        // Files uploaded in the last 7 days
        const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        const recentCount = files.filter((f) => f.uploadedAt > oneWeekAgo).length;

        return { total, completed, pending, failed, completionRate, recentCount };
    }, [files]);

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard
                label="Total Recordings"
                value={stats?.total ?? 0}
                trend={`${stats?.recentCount ?? 0} uploaded this week`}
                trendUp={true}
                accentColor="text-slate-900 dark:text-white"
                dotColor="bg-blue-500"
                loading={loading}
            />
            <KPICard
                label="Transcribed"
                value={stats?.completed ?? 0}
                trend={`${stats?.completionRate ?? 0}% completion rate`}
                trendUp={(stats?.completionRate ?? 0) >= 50}
                accentColor="text-emerald-600 dark:text-emerald-400"
                dotColor="bg-emerald-500"
                loading={loading}
            />
            <KPICard
                label="Pending"
                value={stats?.pending ?? 0}
                trend="Awaiting transcription"
                accentColor="text-amber-600 dark:text-amber-400"
                dotColor="bg-amber-500"
                loading={loading}
            />
            <KPICard
                label="Failed"
                value={stats?.failed ?? 0}
                trend={stats?.failed ? "Needs attention" : "All clear"}
                trendUp={(stats?.failed ?? 0) === 0}
                accentColor="text-red-600 dark:text-red-400"
                dotColor="bg-red-500"
                loading={loading}
            />
        </div>
    );
}
