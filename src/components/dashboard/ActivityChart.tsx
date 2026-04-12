"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useMemo, useState } from "react";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";
import { ChevronDown, Calendar, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white dark:bg-[#1f2937] border border-slate-200 dark:border-white/10 rounded-lg p-3 shadow-xl">
                <p className="text-xs text-slate-500 dark:text-white/50 mb-1.5">{label}</p>
                {payload.map((p: any) => (
                    <div key={p.name} className="flex items-center gap-2 text-xs">
                        <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
                        <span className="text-slate-600 dark:text-white/70 capitalize">{p.name}:</span>
                        <span className="text-slate-900 dark:text-white font-semibold">{p.value}</span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function ActivityChart() {
    const files = useQuery(api.files.getFiles);
    const [period, setPeriod] = useState<"weekly" | "monthly">("weekly");

    const chartData = useMemo(() => {
        if (!files) return [];

        if (period === "weekly") {
            // Last 7 days
            const days = Array.from({ length: 7 }, (_, i) => {
                const d = new Date();
                d.setDate(d.getDate() - (6 - i));
                d.setHours(0, 0, 0, 0);
                return d;
            });

            return days.map((day) => {
                const nextDay = new Date(day);
                nextDay.setDate(nextDay.getDate() + 1);
                const uploadedCount = files.filter(
                    (f) => f.uploadedAt >= day.getTime() && f.uploadedAt < nextDay.getTime()
                ).length;
                const transcribedCount = files.filter(
                    (f) =>
                        f.uploadedAt >= day.getTime() &&
                        f.uploadedAt < nextDay.getTime() &&
                        f.transcriptionStatus === "completed"
                ).length;
                return {
                    day: DAY_LABELS[day.getDay()],
                    uploaded: uploadedCount,
                    transcribed: transcribedCount,
                };
            });
        } else {
            // Last 4 weeks
            return Array.from({ length: 4 }, (_, i) => {
                const weekStart = new Date();
                weekStart.setDate(weekStart.getDate() - (3 - i) * 7 - 6);
                weekStart.setHours(0, 0, 0, 0);
                const weekEnd = new Date(weekStart);
                weekEnd.setDate(weekEnd.getDate() + 7);
                const uploadedCount = files.filter(
                    (f) => f.uploadedAt >= weekStart.getTime() && f.uploadedAt < weekEnd.getTime()
                ).length;
                const transcribedCount = files.filter(
                    (f) =>
                        f.uploadedAt >= weekStart.getTime() &&
                        f.uploadedAt < weekEnd.getTime() &&
                        f.transcriptionStatus === "completed"
                ).length;
                return {
                    day: `Week ${i + 1}`,
                    uploaded: uploadedCount,
                    transcribed: transcribedCount,
                };
            });
        }
    }, [files, period]);

    return (
        <Card className="h-full bg-white dark:bg-[#161b22] border-slate-200 dark:border-white/[0.06] shadow-sm dark:shadow-none">
            <CardHeader className="p-5 pb-0 flex flex-row items-start justify-between space-y-0">
                <div>
                    <CardTitle className="text-sm font-semibold text-slate-800 dark:text-white">Recordings & Transcriptions</CardTitle>
                    <CardDescription className="text-[11px] text-slate-500 dark:text-white/40 mt-0.5">
                        {period === "weekly" ? "Last 7 days" : "Last 4 weeks"} · Volume
                    </CardDescription>
                </div>
                <Select value={period} onValueChange={(v: string) => setPeriod(v as any)}>
                    <SelectTrigger className="w-[110px] h-8 bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-white/[0.08] text-[11px]">
                        <Calendar className="w-3 h-3 mr-2 text-slate-400" />
                        <SelectValue placeholder="Period" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                </Select>
            </CardHeader>
            <CardContent className="p-5 pt-6">
                {files === undefined ? (
                    <div className="h-[200px] flex items-center justify-center">
                        <div className="w-8 h-8 border-2 border-slate-200 dark:border-white/10 border-t-emerald-500 rounded-full animate-spin" />
                    </div>
                ) : (
                    <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-200 dark:text-white/[0.04]" />
                                <XAxis
                                    dataKey="day"
                                    tick={{ fill: "currentColor", fontSize: 10 }}
                                    className="text-slate-500 dark:text-white/[0.35]"
                                    axisLine={{ stroke: "currentColor", className: "text-slate-200 dark:text-white/[0.06]" }}
                                    tickLine={false}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    tick={{ fill: "currentColor", fontSize: 10 }}
                                    className="text-slate-500 dark:text-white/[0.35]"
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Line
                                    type="monotone"
                                    dataKey="uploaded"
                                    stroke="#3b82f6"
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{ r: 4, fill: "#3b82f6" }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="transcribed"
                                    stroke="#10b981"
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{ r: 4, fill: "#10b981" }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}

                <div className="flex items-center gap-4 mt-4">
                    <div className="flex items-center gap-1.5">
                        <span className="w-3 h-0.5 bg-blue-500 rounded" />
                        <span className="text-[11px] text-slate-500 dark:text-white/40">Uploaded</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span className="w-3 h-0.5 bg-emerald-500 rounded" />
                        <span className="text-[11px] text-slate-500 dark:text-white/40">Transcribed</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
