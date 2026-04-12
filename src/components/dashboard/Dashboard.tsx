"use client";

import { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import TopNav from "@/components/dashboard/TopNav";
import KPICards from "@/components/dashboard/KPICards";
import ActivityChart from "@/components/dashboard/ActivityChart";
import QualityChart from "@/components/dashboard/QualityChart";
import RecentRecordings from "@/components/dashboard/RecentRecordings";
import SidebarWidgets from "@/components/dashboard/SidebarWidgets";
import UploadPanel from "@/components/dashboard/UploadPanel";
import TranscriptionPanel from "@/components/dashboard/TranscriptionPanel";
import AIAnalysisPanel from "@/components/dashboard/AIAnalysisPanel";
import { Doc } from "../../../convex/_generated/dataModel";

type NavLabel =
    | "Dashboard"
    | "Recordings"
    | "Upload"
    | "Sentiment"
    | "Compliance"
    | "Agent Insights"
    | "Settings";

export default function Dashboard() {
    const [activeNav, setActiveNav] = useState<NavLabel>("Dashboard");
    const [selectedFile, setSelectedFile] = useState<Doc<"files"> | null>(null);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleNavChange = (label: string) => {
        setActiveNav(label as NavLabel);
        setSidebarOpen(false); // Close sidebar on mobile after nav
    };

    const renderContent = () => {
        switch (activeNav) {
            case "Dashboard":
                return (
                    <div className="p-4 md:p-6 space-y-5">
                        <KPICards />
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                            <div className="lg:col-span-2">
                                <ActivityChart />
                            </div>
                            <QualityChart />
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                            <div className="lg:col-span-2">
                                <RecentRecordings
                                    onFileSelect={(file) => {
                                        setSelectedFile(file);
                                        setActiveNav("Recordings");
                                        setTimeout(() => {
                                            document.getElementById("transcription-panel")?.scrollIntoView({ behavior: "smooth" });
                                        }, 100);
                                    }}
                                />
                            </div>
                            <SidebarWidgets />
                        </div>
                    </div>
                );

            case "Upload":
                return (
                    <div className="p-6">
                        <UploadPanel
                            onUploadComplete={() => {
                                // After uploading, redirect to Recordings tab
                                setTimeout(() => setActiveNav("Recordings"), 1500);
                            }}
                        />
                    </div>
                );

            case "Recordings":
                return (
                    <div className="p-6 space-y-6">
                        {/* Top: file table full width */}
                        <RecentRecordings onFileSelect={setSelectedFile} />

                        {/* Bottom: Transcription panel when a file is selected */}
                        {selectedFile && (
                            <div className="bg-white dark:bg-[#161b22] border border-slate-200 dark:border-white/[0.06] rounded-xl p-6 transition-colors shadow-sm dark:shadow-none">
                                <div className="flex items-center justify-between mb-5">
                                    <div>
                                        <h3 className="text-sm font-semibold text-slate-800 dark:text-white">{selectedFile.name}</h3>
                                        <p className="text-xs text-slate-500 dark:text-white/40 mt-0.5">
                                            Status:{" "}
                                            <span className="capitalize">
                                                {selectedFile.transcriptionStatus ?? "pending"}
                                            </span>
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setSelectedFile(null)}
                                        className="text-xs text-slate-400 hover:text-slate-600 dark:text-white/30 dark:hover:text-white/60 transition-colors"
                                    >
                                        ✕ Close
                                    </button>
                                </div>

                                {selectedFile.transcription && (
                                    <div>
                                        <p className="text-[11px] text-slate-500 dark:text-white/40 uppercase tracking-wider mb-3">
                                            Transcription
                                        </p>
                                        <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                                            {selectedFile.transcription
                                                .split(/(?=Speaker [A-Z]:)/)
                                                .map((u, i) => {
                                                    const ci = u.indexOf(":");
                                                    const label = ci !== -1 ? u.slice(0, ci + 1) : "";
                                                    const body = ci !== -1 ? u.slice(ci + 1).trim() : u.trim();
                                                    return (
                                                        <p key={i} className="text-sm text-slate-700 dark:text-white/70 bg-slate-50 dark:bg-white/[0.02] rounded-lg px-3 py-2 border border-slate-100 dark:border-none">
                                                            {label && (
                                                                <span className="font-semibold text-slate-900 dark:text-white/90">{label} </span>
                                                            )}
                                                            {body}
                                                        </p>
                                                    );
                                                })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Transcription form at the bottom */}
                        <div id="transcription-panel">
                            <TranscriptionPanel
                                onTranscriptionComplete={(_text, file) => {
                                    setSelectedFile(file);
                                }}
                            />
                        </div>
                    </div>
                );

            case "Sentiment":
                return (
                    <div className="p-6">
                        <AIAnalysisPanel />
                    </div>
                );

            case "Compliance":
                return (
                    <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-orange-100 dark:bg-orange-500/15 border border-orange-200 dark:border-orange-500/25 flex items-center justify-center">
                            <span className="text-2xl">🛡️</span>
                        </div>
                        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Compliance</h2>
                        <p className="text-sm text-slate-500 dark:text-white/40 max-w-md">
                            Compliance monitoring will be available once recordings are analyzed. Transcribe your recordings and run AI analysis to surface compliance flags.
                        </p>
                    </div>
                );

            case "Agent Insights":
                return (
                    <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/25 flex items-center justify-center">
                            <span className="text-2xl">🧠</span>
                        </div>
                        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Agent Insights</h2>
                        <p className="text-sm text-slate-500 dark:text-white/40 max-w-md">
                            Per-agent performance insights are derived from analyzed recordings. Complete the upload → transcription → AI analysis pipeline to unlock this view.
                        </p>
                    </div>
                );

            case "Settings":
                return (
                    <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.06] flex items-center justify-center">
                            <span className="text-2xl">⚙️</span>
                        </div>
                        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Settings</h2>
                        <p className="text-sm text-slate-500 dark:text-white/40 max-w-md">Settings panel coming soon.</p>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="flex h-screen bg-slate-50 dark:bg-[#0d1117] overflow-hidden transition-colors relative">
            <Sidebar
                activeNav={activeNav}
                onNavChange={handleNavChange}
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <TopNav
                    title={activeNav}
                    onUploadClick={() => setActiveNav("Upload")}
                    onMenuClick={() => setSidebarOpen(true)}
                />

                <div className="flex-1 overflow-y-auto">{renderContent()}</div>
            </div>
        </div>
    );
}
