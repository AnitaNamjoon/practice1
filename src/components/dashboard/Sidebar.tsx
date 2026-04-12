"use client";

import { useState } from "react";
import {
    LayoutDashboard,
    Mic,
    Upload,
    SmilePlus,
    BrainCircuit,
    ChevronRight,
    LogOut,
    X,
} from 'lucide-react'; // force update
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface NavItem {
    icon: any;
    label: string;
    href: string;
    active?: boolean;
    badge?: number | string;
}

interface NavGroup {
    label: string;
    items: NavItem[];
}

const navGroups: NavGroup[] = [
    {
        label: "MAIN",
        items: [
            { icon: LayoutDashboard, label: "Dashboard", href: "#dashboard", active: true },
            { icon: Mic, label: "Recordings", href: "#recordings" },
            { icon: Upload, label: "Upload", href: "#upload" },
        ],
    },
    {
        label: "ANALYTICS",
        items: [
            { icon: SmilePlus, label: "Sentiment", href: "#sentiment" },
            { icon: BrainCircuit, label: "Agent Insights", href: "#insights" },
        ],
    },
];

interface SidebarProps {
    activeNav: string;
    onNavChange: (label: string) => void;
    isOpen?: boolean;
    onClose?: () => void;
}

export default function Sidebar({ activeNav, onNavChange, isOpen, onClose }: SidebarProps) {
    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside className={cn(
                "flex flex-col w-[240px] min-h-screen bg-[#0d1117] border-r border-white/[0.06] flex-shrink-0 transition-transform duration-300 ease-in-out z-50",
                "fixed inset-y-0 left-0 lg:static lg:translate-x-0",
                isOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                {/* Mobile Close Button */}
                <button
                    onClick={onClose}
                    className="absolute right-4 top-5 p-1 text-white/50 hover:text-white lg:hidden"
                >
                    <X className="w-5 h-5" />
                </button>
                {/* Logo */}
                <button
                    onClick={() => window.location.reload()}
                    className="flex items-center gap-2.5 px-5 py-5 w-full text-left hover:bg-white/[0.02] transition-colors cursor-pointer"
                >
                    <div className="w-7 h-7 rounded-md bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                        <Mic className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                    <div className="text-white font-bold tracking-wide text-base leading-tight">
                        Voice
                    </div>
                </button>

                <Separator className="bg-white/[0.06] mx-0" />

                {/* Nav */}
                <nav className="flex-1 px-3 py-4 space-y-5">
                    {navGroups.map((group) => (
                        <div key={group.label}>
                            <p className="px-2 mb-1.5 text-[10px] font-semibold text-white/30 tracking-widest uppercase">
                                {group.label}
                            </p>
                            <ul className="space-y-0.5">
                                {group.items.map((item) => {
                                    const isActive = activeNav === item.label;
                                    return (
                                        <li key={item.label}>
                                            <button
                                                onClick={() => onNavChange(item.label)}
                                                className={cn(
                                                    "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-all duration-150 group",
                                                    isActive
                                                        ? "bg-white/[0.08] text-white"
                                                        : "text-white/50 hover:text-white/80 hover:bg-white/[0.04]"
                                                )}
                                            >
                                                <item.icon
                                                    className={cn(
                                                        "w-4 h-4 flex-shrink-0",
                                                        isActive ? "text-emerald-400" : "text-white/40 group-hover:text-white/60"
                                                    )}
                                                />
                                                <span className="flex-1 text-left font-medium">{item.label}</span>
                                                {item.badge && (
                                                    <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 text-[10px] h-4 px-1.5 min-w-[18px] flex items-center justify-center">
                                                        {item.badge}
                                                    </Badge>
                                                )}
                                                {isActive && <ChevronRight className="w-3 h-3 text-white/30" />}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>

                {/* Logout */}
                <div className="px-3 pb-6">
                    <Separator className="bg-white/[0.06] mb-4 mx-0 w-full" />
                    <button className="flex items-center gap-3 px-3 py-1.5 w-full text-sm font-medium text-[#fdb384] hover:text-[#ffcda7] transition-colors group">
                        <LogOut className="w-4 h-4" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
