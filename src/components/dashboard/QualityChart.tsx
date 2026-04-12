"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { TrendingUp, Activity, BarChart3, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white dark:bg-[#1f2937] border border-slate-200 dark:border-white/10 rounded-lg px-3 py-2 shadow-xl">
                <p className="text-xs text-slate-800 dark:text-white font-medium">
                    {payload[0].name}: {payload[0].value}
                </p>
            </div>
        );
    }
    return null;
};

const STATUS_COLORS = {
    Completed: "#10b981",
    Pending: "#f59e0b",
    Failed: "#ef4444",
};

export default function QualityChart() {
    const files = useQuery(api.files.getFiles);

    const data = useMemo(() => {
        if (!files) return [];
        const completed = files.filter((f) => f.transcriptionStatus === "completed").length;
        const pending = files.filter(
            (f) => !f.transcriptionStatus || f.transcriptionStatus === "pending"
        ).length;
        const failed = files.filter((f) => f.transcriptionStatus === "failed").length;
        const total = files.length;
        if (total === 0) return [];
        return [
            { name: "Completed", value: completed, color: STATUS_COLORS.Completed },
            { name: "Pending", value: pending, color: STATUS_COLORS.Pending },
            { name: "Failed", value: failed, color: STATUS_COLORS.Failed },
        ].filter((d) => d.value > 0);
    }, [files]);

    const totalFiles = files?.length ?? 0;

    return (
        <Card className="w-full bg-white dark:bg-[#161b22] border-slate-200 dark:border-white/[0.06] shadow-sm dark:shadow-none">
            <CardHeader className="p-5 pb-0">
                <CardTitle className="text-sm font-semibold text-slate-800 dark:text-white">Status Distribution</CardTitle>
                <CardDescription className="text-[11px] text-slate-500 dark:text-white/40 mt-0.5">All recordings · by status</CardDescription>
            </CardHeader>
            <CardContent className="p-5 pt-6">
                {files === undefined ? (
                    <div className="h-[140px] flex items-center justify-center">
                        <div className="w-8 h-8 border-2 border-slate-200 dark:border-white/10 border-t-emerald-500 rounded-full animate-spin" />
                    </div>
                ) : totalFiles === 0 ? (
                    <div className="h-[140px] flex items-center justify-center">
                        <p className="text-xs text-slate-400 dark:text-white/30 text-center">No recordings yet.<br />Upload one to get started.</p>
                    </div>
                ) : (
                    <div className="relative flex justify-center h-[140px]">
                        <ResponsiveContainer width={140} height={140}>
                            <PieChart>
                                <Pie
                                    data={data}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={44}
                                    outerRadius={66}
                                    dataKey="value"
                                    nameKey="name"
                                    strokeWidth={0}
                                    paddingAngle={2}
                                >
                                    {data.map((entry) => (
                                        <Cell key={entry.name} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center">
                                <p className="text-lg font-bold text-slate-800 dark:text-white">{totalFiles}</p>
                                <p className="text-[9px] text-slate-400 dark:text-white/30 uppercase tracking-widest">Total</p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-6 space-y-2">
                    {data.map((item) => (
                        <div key={item.name} className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.color }} />
                            <span className="text-xs text-slate-600 dark:text-white/60 flex-1">{item.name}</span>
                            <div className="w-16 h-1 bg-slate-100 dark:bg-white/[0.06] rounded-full overflow-hidden">
                                <div
                                    className="h-full rounded-full"
                                    style={{
                                        width: totalFiles > 0 ? `${(item.value / totalFiles) * 100}%` : "0%",
                                        background: item.color,
                                    }}
                                />
                            </div>
                            <span className="text-xs text-slate-500 dark:text-white/50 w-6 text-right">{item.value}</span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
