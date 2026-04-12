"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc } from "../../../convex/_generated/dataModel";
import { useState } from "react";
import { Play, MoreHorizontal, Radio, FileAudio, ChevronRight, FileText, Download, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

type RecordingStatus = "completed" | "pending" | "failed" | undefined;

const statusVariants: Record<string, "outline" | "secondary" | "destructive"> = {
    completed: "outline",
    pending: "secondary",
    failed: "destructive",
};

const statusClasses: Record<string, string> = {
    completed: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20",
    pending: "bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20",
    failed: "", // use default destructive
};

const statusLabel: Record<string, string> = {
    completed: "Transcribed",
    pending: "Pending",
    failed: "Failed",
};

function formatBytes(bytes: number) {
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface RecentRecordingsProps {
    onFileSelect?: (file: Doc<"files">) => void;
}

export default function RecentRecordings({ onFileSelect }: RecentRecordingsProps) {
    const files = useQuery(api.files.getFiles);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const loading = files === undefined;

    const handleClick = (file: Doc<"files">) => {
        setSelectedId(file._id === selectedId ? null : file._id);
        onFileSelect?.(file);
    };

    if (!files && !loading) return null;

    return (
        <Card className="w-full bg-white dark:bg-[#161b22] border-slate-200 dark:border-white/[0.06] shadow-sm dark:shadow-none overflow-hidden">
            <CardHeader className="px-5 py-4 flex flex-row items-center justify-between border-b border-slate-200 dark:border-white/[0.06] space-y-0">
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2.5">
                        <CardTitle className="text-sm font-semibold text-slate-800 dark:text-white">Recent Recordings</CardTitle>
                        <Badge variant="outline" className="h-4.5 gap-1 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/25 px-1.5 py-0 rounded-full text-[9px] font-bold uppercase tracking-wider">
                            <Radio className="w-2.5 h-2.5 animate-pulse" />
                            Live
                        </Badge>
                    </div>
                    <CardDescription className="text-[11px] text-slate-500 dark:text-white/40">
                        Click a row to view transcription & analysis
                    </CardDescription>
                </div>
                <div className="text-[10px] font-medium text-slate-400 dark:text-white/25 bg-slate-50 dark:bg-white/[0.03] px-2 py-1 rounded-md border border-slate-100 dark:border-white/[0.05]">
                    {files?.length ?? 0} TOTAL
                </div>
            </CardHeader>

            <CardContent className="p-0">
                {loading ? (
                    <div className="p-12 flex items-center justify-center">
                        <div className="w-8 h-8 border-2 border-slate-200 dark:border-white/10 border-t-emerald-500 rounded-full animate-spin" />
                    </div>
                ) : !files || files.length === 0 ? (
                    <div className="p-16 flex flex-col items-center justify-center gap-4 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.05] flex items-center justify-center shadow-inner">
                            <FileAudio className="w-7 h-7 text-slate-300 dark:text-white/10" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-semibold text-slate-700 dark:text-white/60">No recordings yet</p>
                            <p className="text-xs text-slate-400 dark:text-white/20">Upload an audio file to get started with analysis</p>
                        </div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="border-b border-slate-100 dark:border-white/[0.04] hover:bg-transparent">
                                    <TableHead className="px-5 h-10 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-white/20">File</TableHead>
                                    <TableHead className="px-5 h-10 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-white/20">Size</TableHead>
                                    <TableHead className="px-5 h-10 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-white/20">Uploaded</TableHead>
                                    <TableHead className="px-5 h-10 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-white/20">Status</TableHead>
                                    <TableHead className="px-5 h-10 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-white/20 w-10"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {files.map((file, i) => {
                                    const status = (file.transcriptionStatus ?? "pending") as RecordingStatus;
                                    const isSelected = selectedId === file._id;

                                    return (
                                        <TableRow
                                            key={file._id}
                                            onClick={() => handleClick(file)}
                                            className={cn(
                                                "border-b border-slate-50 dark:border-white/[0.02] cursor-pointer group transition-all duration-200",
                                                isSelected ? "bg-blue-50/40 dark:bg-blue-500/[0.05]" : "hover:bg-slate-50 dark:hover:bg-white/[0.01]"
                                            )}
                                        >
                                            <TableCell className="px-5 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <div className="min-w-0 max-w-[200px]">
                                                        <p className={cn("text-xs font-semibold truncate transition-colors",
                                                            isSelected ? "text-blue-600 dark:text-blue-400" : "text-slate-700 dark:text-white/80 group-hover:text-slate-900 group-hover:dark:text-white"
                                                        )}>
                                                            {file.name}
                                                        </p>
                                                        <p className="text-[10px] text-slate-400 dark:text-white/25 font-medium mt-0.5">{file.contentType?.split('/')[1]?.toUpperCase() ?? 'AUDIO'}</p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-5 py-3.5">
                                                <span className="text-[11px] font-medium text-slate-500 dark:text-white/40">{formatBytes(file.size)}</span>
                                            </TableCell>
                                            <TableCell className="px-5 py-3.5">
                                                <span className="text-[11px] font-medium text-slate-500 dark:text-white/40">
                                                    {formatDistanceToNow(file.uploadedAt, { addSuffix: true })}
                                                </span>
                                            </TableCell>
                                            <TableCell className="px-5 py-3.5">
                                                <Badge
                                                    variant={statusVariants[status as string] || "secondary"}
                                                    className={cn("h-5 text-[9px] font-bold px-2 rounded-md", statusClasses[status as string])}
                                                >
                                                    {status === "pending" && (
                                                        <span className="w-1 h-1 rounded-full bg-current mr-1.5 animate-pulse" />
                                                    )}
                                                    {statusLabel[status as string] ?? "Pending"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="px-5 py-3.5 text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild onClick={(e: React.MouseEvent) => e.stopPropagation()}>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-white/10 dark:text-white/20">
                                                            <MoreHorizontal className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-40">
                                                        <DropdownMenuItem className="text-xs gap-2">
                                                            <Play className="w-3.5 h-3.5" /> Play Audio
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem className="text-xs gap-2">
                                                            <FileText className="w-3.5 h-3.5" /> View Results
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem className="text-xs gap-2">
                                                            <Download className="w-3.5 h-3.5" /> Download
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem className="text-xs gap-2 text-red-500 focus:text-red-500 focus:bg-red-50 dark:focus:bg-red-500/10">
                                                            <Trash2 className="w-3.5 h-3.5" /> Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
