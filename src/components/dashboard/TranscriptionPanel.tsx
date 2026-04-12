"use client";

import { useState, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc, Id } from "../../../convex/_generated/dataModel";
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
import { Mic, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const LANGUAGES = [
    { code: "en", label: "English" },
    { code: "fr", label: "French" },
    { code: "de", label: "German" },
    { code: "sw", label: "Swahili" },
] as const;

type LanguageCode = (typeof LANGUAGES)[number]["code"];

interface TranscriptionPanelProps {
    onTranscriptionComplete?: (text: string, file: Doc<"files">) => void;
    defaultFileId?: string;
}

export default function TranscriptionPanel({ onTranscriptionComplete, defaultFileId }: TranscriptionPanelProps) {
    const files = useQuery(api.files.getFiles);
    const [selectedFileId, setSelectedFileId] = useState<string>("");
    const [language, setLanguage] = useState<LanguageCode>("en");
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [result, setResult] = useState<string>("");
    const [error, setError] = useState("");

    // Auto-select from prop or sessionStorage if coming from upload
    useEffect(() => {
        if (defaultFileId) {
            setSelectedFileId(defaultFileId);
            return;
        }
        if (!files) return;

        const raw = sessionStorage.getItem("uploadedFile");
        if (raw) {
            try {
                const parsed = JSON.parse(raw) as { fileId: string };
                if (parsed.fileId) setSelectedFileId(parsed.fileId);
            } catch { /* ignore */ }
        }
    }, [defaultFileId, files?.length]);

    const selectedFile = files?.find((f) => f._id === selectedFileId);
    const pendingFiles = files?.filter(
        (f) => !f.transcriptionStatus || f.transcriptionStatus === "pending"
    ) ?? [];

    const handleTranscribe = async () => {
        if (!selectedFile) return;
        setIsTranscribing(true);
        setError("");
        setResult("");

        try {
            const response = await axios.post<{ transcription: string }>("/api/transcribe", {
                url: selectedFile.ufsUrl,
                language,
                fileId: selectedFile._id,
            });

            const text = response.data.transcription;
            setResult(text);
            sessionStorage.setItem(
                "transcription",
                JSON.stringify({
                    text,
                    language: LANGUAGES.find((l) => l.code === language)?.label ?? language,
                    fileName: selectedFile.name,
                })
            );
            onTranscriptionComplete?.(text, selectedFile);
        } catch (err) {
            const msg = axios.isAxiosError(err)
                ? err.response?.data?.error ?? "Transcription failed"
                : "An unexpected error occurred";
            setError(msg);
        } finally {
            setIsTranscribing(false);
        }
    };

    const utterances = result
        .split(/(?=Speaker [A-Z]:)/)
        .map((s) => s.trim())
        .filter(Boolean);

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 flex items-center justify-center shadow-sm">
                        <Mic className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Transcribe Recording</h2>
                </div>
                <p className="text-sm text-slate-500 dark:text-white/40 leading-relaxed">
                    Convert your audio recordings into accurate text transcripts.
                    Select a file and preferred language to start.
                </p>
            </div>

            <div className="space-y-4">
                {/* Configuration Card */}
                <Card className="bg-white dark:bg-[#161b22] border-slate-200 dark:border-white/[0.06] shadow-sm dark:shadow-none">
                    <CardContent className="p-6 space-y-6">
                        {/* File selector */}
                        <div className="space-y-2.5">
                            <label className="text-[10px] font-bold text-slate-400 dark:text-white/20 uppercase tracking-widest">
                                Select Recording
                            </label>
                            {!files ? (
                                <div className="h-10 bg-slate-100 dark:bg-white/[0.04] rounded-lg animate-pulse" />
                            ) : pendingFiles.length === 0 ? (
                                <Alert className="bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400/80">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertTitle>No pending recordings</AlertTitle>
                                    <AlertDescription>Upload a file first to begin transcription.</AlertDescription>
                                </Alert>
                            ) : (
                                <Select value={selectedFileId} onValueChange={setSelectedFileId}>
                                    <SelectTrigger className="w-full bg-slate-50/50 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08] focus:ring-blue-500/20">
                                        <SelectValue placeholder="Choose a file to transcribe" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {files.map((f) => (
                                            <SelectItem key={f._id} value={f._id} className="text-xs">
                                                {f.name}
                                                {f.transcriptionStatus === "completed" && " (Completed)"}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        </div>

                        {/* Language */}
                        <div className="space-y-2.5">
                            <label className="text-[10px] font-bold text-slate-400 dark:text-white/20 uppercase tracking-widest">
                                Transcription Language
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {LANGUAGES.map((lang) => (
                                    <Button
                                        key={lang.code}
                                        type="button"
                                        variant={language === lang.code ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setLanguage(lang.code)}
                                        className={cn(
                                            "h-10 text-xs font-medium transition-all shadow-none",
                                            language === lang.code
                                                ? "bg-blue-600 hover:bg-blue-700 text-white border-transparent"
                                                : "bg-slate-50/50 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-white/40 hover:bg-slate-100 dark:hover:bg-white/[0.04]"
                                        )}
                                    >
                                        {lang.label}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <Button
                            onClick={handleTranscribe}
                            disabled={isTranscribing || !selectedFile}
                            className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-blue-500/20 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100"
                        >
                            {isTranscribing ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Transcribing {LANGUAGES.find((l) => l.code === language)?.label}…
                                </>
                            ) : (
                                <>
                                    <Mic className="w-4 h-4 mr-2" />
                                    Start Transcription
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>

                {/* Error */}
                {error && (
                    <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-2">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Transcription Error</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                {/* Result Card */}
                {result && (
                    <Card className="bg-white dark:bg-[#161b22] border-slate-200 dark:border-white/[0.06] shadow-sm dark:shadow-none overflow-hidden animate-in fade-in zoom-in-95 duration-500">
                        <CardHeader className="px-6 py-4 border-b border-slate-100 dark:border-white/[0.04] bg-slate-50/30 dark:bg-white/[0.01] flex flex-row items-center justify-between space-y-0">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                                <CardTitle className="text-sm font-semibold text-slate-800 dark:text-white/90">Transcription Results</CardTitle>
                            </div>
                            <Badge variant="secondary" className="h-5 text-[9px] font-bold px-2 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 uppercase border-blue-100 dark:border-blue-500/20">
                                {LANGUAGES.find((l) => l.code === language)?.label}
                            </Badge>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-3 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-white/10">
                                {utterances.map((utterance, i) => {
                                    const colonIdx = utterance.indexOf(":");
                                    const label = colonIdx !== -1 ? utterance.slice(0, colonIdx + 1) : "";
                                    const body = colonIdx !== -1 ? utterance.slice(colonIdx + 1).trim() : utterance;
                                    return (
                                        <div key={i} className="group">
                                            <div className="relative p-4 rounded-2xl bg-slate-50/50 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/[0.04] transition-all hover:bg-slate-100/50 dark:hover:bg-white/[0.04] hover:border-slate-300/60 dark:hover:border-white/[0.08]">
                                                {label && (
                                                    <span className="block text-[10px] font-bold text-blue-600 dark:text-blue-400/70 uppercase tracking-widest mb-1.5 opacity-80">
                                                        {label.replace(':', '')}
                                                    </span>
                                                )}
                                                <p className="text-sm text-slate-700 dark:text-white/70 leading-relaxed font-medium">
                                                    {body}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div >
    );
}
