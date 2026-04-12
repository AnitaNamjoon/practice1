"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UploadDropzone } from "@/utils/uploadthing";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../convex/_generated/api";
import { AlertCircle, CheckCircle2, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

interface UploadPanelProps {
    onUploadComplete?: (fileInfo: { ufsUrl: string; name: string; fileId: string }) => void;
}

export default function UploadPanel({ onUploadComplete }: UploadPanelProps) {
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center justify-center shadow-sm">
                        <Upload className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Upload Recording</h2>
                </div>
                <p className="text-sm text-slate-500 dark:text-white/40 leading-relaxed">
                    Upload your audio files for high-precision transcription and deep AI analysis.
                    Supports various formats up to 64MB.
                </p>
            </div>

            {/* Dropzone Card */}
            <Card className="bg-white dark:bg-[#161b22] border-slate-200 dark:border-white/[0.06] shadow-sm dark:shadow-none overflow-hidden">
                <CardContent className="p-8">
                    <div className="rounded-xl border-2 border-dashed border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.01] p-4 transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                        <UploadDropzone
                            endpoint="audioUpload"
                            appearance={{
                                container: {
                                    border: "none",
                                    padding: "24px",
                                    minHeight: "180px",
                                },
                                label: {
                                    color: "var(--foreground)",
                                    fontSize: "15px",
                                    fontWeight: "600",
                                },
                                allowedContent: {
                                    color: "var(--muted-foreground)",
                                    fontSize: "12px",
                                    marginTop: "4px",
                                },
                                button: {
                                    background: "hsl(var(--primary))",
                                    borderRadius: "calc(var(--radius) - 2px)",
                                    fontSize: "13px",
                                    fontWeight: "600",
                                    paddingLeft: "24px",
                                    paddingRight: "24px",
                                    height: "36px",
                                    marginTop: "16px",
                                    transition: "all 0.2s ease",
                                },
                            }}
                            onClientUploadComplete={async (res) => {
                                if (res?.[0]) {
                                    const file = res[0];
                                    try {
                                        setError("");
                                        const fileId = await convex.mutation(api.files.saveFile, {
                                            name: file.name,
                                            url: file.ufsUrl,
                                            ufsUrl: file.ufsUrl,
                                            size: file.size,
                                            contentType: file.type ?? "audio/*",
                                        });
                                        const fileInfo = {
                                            ufsUrl: file.ufsUrl,
                                            name: file.name,
                                            fileId: fileId as string,
                                        };
                                        sessionStorage.setItem("uploadedFile", JSON.stringify(fileInfo));
                                        setSuccess(`"${file.name}" uploaded successfully!`);
                                        onUploadComplete?.(fileInfo);
                                    } catch (err) {
                                        console.error("Failed to save file:", err);
                                        setError("File uploaded but failed to save to database.");
                                    }
                                }
                            }}
                            onUploadError={(uploadError: Error) => {
                                setError(`Upload failed: ${uploadError.message}`);
                            }}
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Feedback Alerts */}
            {error && (
                <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Upload Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {success && (
                <Alert className="bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-800 dark:text-emerald-400 animate-in fade-in slide-in-from-top-2 duration-300">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <AlertTitle className="font-bold">Success!</AlertTitle>
                    <AlertDescription className="text-emerald-700/80 dark:text-emerald-400/80">
                        {success} Navigate to Recordings to transcribe it.
                    </AlertDescription>
                </Alert>
            )}
        </div>
    );
}
