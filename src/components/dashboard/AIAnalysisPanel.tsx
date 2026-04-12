"use client";

import { useState, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BrainCircuit, Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface SentimentSegment {
    speaker: string;
    text: string;
    sentiment: "positive" | "neutral" | "negative";
}

interface Analysis {
    segments: SentimentSegment[];
    summaryMetrics: {
        customerSatisfaction: number;
        issueResolution: "resolved" | "unresolved" | "partial";
        keyThemes: string[];
        summary: string;
    };
}

const sentimentStyles: Record<string, string> = {
    positive: "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400",
    neutral: "bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-white/[0.06] text-slate-600 dark:text-white/50",
    negative: "bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400",
};

const resolutionVariants: Record<string, "outline" | "secondary" | "destructive"> = {
    resolved: "outline",
    partial: "secondary",
    unresolved: "destructive",
};

const resolutionClasses: Record<string, string> = {
    resolved: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20",
    partial: "bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20",
    unresolved: "", // use default destructive
};

export default function AIAnalysisPanel() {
    const files = useQuery(api.files.getFiles);
    const [selectedFileId, setSelectedFileId] = useState("");
    const [analysis, setAnalysis] = useState<Analysis | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState("");

    // Auto-select file that has a transcription
    useEffect(() => {
        const raw = sessionStorage.getItem("uploadedFile");
        if (raw && files) {
            try {
                const parsed = JSON.parse(raw) as { fileId: string };
                if (parsed.fileId) setSelectedFileId(parsed.fileId);
            } catch { /* ignore */ }
        }
    }, [files]);

    const transcribedFiles = (files ?? []).filter(
        (f) => f.transcriptionStatus === "completed" && f.transcription
    );
    const selectedFile = files?.find((f) => f._id === selectedFileId);
    const hasTranscription = !!selectedFile?.transcription;

    const handleAnalyze = async () => {
        if (!selectedFile?.transcription) return;
        setIsAnalyzing(true);
        setError("");
        setAnalysis(null);
        try {
            const res = await axios.post<Analysis>("/api/ai", {
                text: selectedFile.transcription,
            });
            setAnalysis(res.data);
        } catch (err) {
            const msg = axios.isAxiosError(err)
                ? err.response?.data?.error ?? "Analysis failed"
                : "An unexpected error occurred";
            setError(msg);
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 flex items-center justify-center shadow-sm">
                        <BrainCircuit className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">AI Conversation Analysis</h2>
                </div>
                <p className="text-sm text-slate-500 dark:text-white/40 leading-relaxed">
                    Understand your conversations better with automated sentiment detection,
                    theme extraction, and resolution tracking.
                </p>
            </div>

            <div className="space-y-4">
                {/* File Selector & Preview */}
                <Card className="bg-white dark:bg-[#161b22] border-slate-200 dark:border-white/[0.06] shadow-sm dark:shadow-none">
                    <CardContent className="p-6 space-y-6">
                        <div className="space-y-2.5">
                            <label className="text-[10px] font-bold text-slate-400 dark:text-white/20 uppercase tracking-widest">
                                Select Transcribed Recording
                            </label>
                            {!files ? (
                                <div className="h-10 bg-slate-100 dark:bg-white/[0.04] rounded-lg animate-pulse" />
                            ) : transcribedFiles.length === 0 ? (
                                <Alert className="bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400/80">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertTitle>No transcribed recordings</AlertTitle>
                                    <AlertDescription>Transcribe a file first to perform AI analysis.</AlertDescription>
                                </Alert>
                            ) : (
                                <Select value={selectedFileId} onValueChange={setSelectedFileId}>
                                    <SelectTrigger className="w-full bg-slate-50/50 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08] focus:ring-violet-500/20">
                                        <SelectValue placeholder="Choose a transcribed file" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {transcribedFiles.map((f) => (
                                            <SelectItem key={f._id} value={f._id} className="text-xs">
                                                {f.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        </div>

                        {selectedFile?.transcription && (
                            <div className="p-4 rounded-xl bg-slate-50/50 dark:bg-white/[0.01] border border-slate-200/60 dark:border-white/[0.04]">
                                <h4 className="text-[10px] font-bold text-slate-400 dark:text-white/20 uppercase tracking-widest mb-2">
                                    Transcription Preview
                                </h4>
                                <p className="text-sm text-slate-600 dark:text-white/60 leading-relaxed line-clamp-3 italic">
                                    "{selectedFile.transcription}"
                                </p>
                            </div>
                        )}

                        <Button
                            onClick={handleAnalyze}
                            disabled={isAnalyzing || !hasTranscription}
                            className="w-full h-11 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-violet-500/20 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100"
                        >
                            {isAnalyzing ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    AI is analyzing conversation…
                                </>
                            ) : (
                                <>
                                    <BrainCircuit className="w-4 h-4 mr-2" />
                                    Run AI Analysis
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>

                {error && (
                    <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-2">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Analysis Error</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                {/* Analysis results */}
                {analysis?.summaryMetrics && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Metrics Overview */}
                        <Card className="bg-white dark:bg-[#161b22] border-slate-200 dark:border-white/[0.06] shadow-sm dark:shadow-none overflow-hidden">
                            <CardHeader className="px-6 py-4 border-b border-slate-100 dark:border-white/[0.04] bg-slate-50/30 dark:bg-white/[0.01]">
                                <CardTitle className="text-sm font-semibold text-slate-800 dark:text-white/90">Analysis Summary</CardTitle>
                            </CardHeader>
                            <CardContent className="p-6 space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                        <p className="text-[10px] font-bold text-slate-400 dark:text-white/20 uppercase tracking-widest">Satisfaction Score</p>
                                        <div className="flex items-end gap-2">
                                            <span className="text-3xl font-bold text-slate-900 dark:text-white">
                                                {analysis.summaryMetrics.customerSatisfaction}%
                                            </span>
                                        </div>
                                        <Progress value={analysis.summaryMetrics.customerSatisfaction} className="h-1.5 bg-slate-100 dark:bg-white/5" />
                                    </div>
                                    <div className="space-y-3">
                                        <p className="text-[10px] font-bold text-slate-400 dark:text-white/20 uppercase tracking-widest">Issue Resolution</p>
                                        <div className="pt-1">
                                            <Badge
                                                variant={resolutionVariants[analysis.summaryMetrics.issueResolution]}
                                                className={cn("h-7 px-3 text-[11px] font-bold rounded-lg border uppercase tracking-wider", resolutionClasses[analysis.summaryMetrics.issueResolution])}
                                            >
                                                {analysis.summaryMetrics.issueResolution}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 rounded-xl bg-slate-50/50 dark:bg-white/[0.01] border border-slate-200/60 dark:border-white/[0.04]">
                                    <p className="text-sm text-slate-700 dark:text-white/70 leading-relaxed font-medium">
                                        {analysis.summaryMetrics.summary}
                                    </p>
                                </div>

                                {analysis.summaryMetrics.keyThemes?.length > 0 && (
                                    <div className="space-y-3">
                                        <p className="text-[10px] font-bold text-slate-400 dark:text-white/20 uppercase tracking-widest">Key Themes Extracted</p>
                                        <div className="flex flex-wrap gap-2">
                                            {analysis.summaryMetrics.keyThemes.map((theme, i) => (
                                                <Badge key={i} variant="secondary" className="px-3 py-1 bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-100 dark:border-violet-500/20 text-[10px] font-semibold">
                                                    {theme}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Sentiment Segments */}
                        {analysis.segments?.length > 0 && (
                            <Card className="bg-white dark:bg-[#161b22] border-slate-200 dark:border-white/[0.06] shadow-sm dark:shadow-none">
                                <CardHeader className="px-6 py-4 border-b border-slate-100 dark:border-white/[0.04] bg-slate-50/30 dark:bg-white/[0.01]">
                                    <CardTitle className="text-sm font-semibold text-slate-800 dark:text-white/90">Sentiment Breakdown</CardTitle>
                                </CardHeader>
                                <CardContent className="p-6">
                                    <div className="space-y-3">
                                        {analysis.segments.map((seg, i) => (
                                            <div key={i} className={cn("relative p-4 rounded-2xl border transition-all hover:scale-[1.01]", sentimentStyles[seg.sentiment])}>
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-[10px] font-bold opacity-80 uppercase tracking-widest">{seg.speaker}</span>
                                                    <Badge variant="outline" className="text-[9px] h-4 px-1.5 font-bold uppercase tracking-tighter opacity-70 bg-white/50 dark:bg-black/20 border-transparent">
                                                        {seg.sentiment}
                                                    </Badge>
                                                </div>
                                                <p className="text-sm leading-relaxed font-medium">
                                                    {seg.text}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
