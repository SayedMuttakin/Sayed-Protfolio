"use client";

import { useState, useEffect } from "react";

interface Stats {
    projects: number;
    experiences: number;
    pricing: number;
}

export default function AdminDashboard() {
    const [stats, setStats] = useState<Stats>({ projects: 0, experiences: 0, pricing: 0 });

    useEffect(() => {
        const token = localStorage.getItem("admin_token");
        fetch("/api/admin/stats", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((res) => res.json())
            .then(setStats)
            .catch(console.error);
    }, []);

    const cards = [
        { label: "Total Projects", value: stats.projects, color: "from-purple-500 to-violet-600", icon: "M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" },
        { label: "Experience Cards", value: stats.experiences, color: "from-blue-500 to-cyan-500", icon: "M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z" },
        { label: "Pricing Plans", value: stats.pricing, color: "from-amber-500 to-orange-500", icon: "M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" },
    ];

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">Dashboard</h1>
                <p className="text-white/40 mt-1">Overview of your portfolio content</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {cards.map((card) => (
                    <div
                        key={card.label}
                        className="relative overflow-hidden bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 hover:border-white/[0.1] transition-all duration-300"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-white/40 text-sm">{card.label}</p>
                                <p className="text-4xl font-bold text-white mt-2">{card.value}</p>
                            </div>
                            <div className={`w-14 h-14 bg-gradient-to-br ${card.color} rounded-2xl flex items-center justify-center opacity-80`}>
                                <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d={card.icon} />
                                </svg>
                            </div>
                        </div>
                        <div className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r ${card.color} w-full opacity-50`}></div>
                    </div>
                ))}
            </div>

            {/* Quick Actions */}
            <div className="mt-10">
                <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { name: "Add Project", href: "/admin/dashboard/projects", color: "purple" },
                        { name: "Add Experience", href: "/admin/dashboard/experiences", color: "blue" },
                        { name: "Edit Banner", href: "/admin/dashboard/banner", color: "green" },
                        { name: "Edit Pricing", href: "/admin/dashboard/pricing", color: "amber" },
                    ].map((action) => (
                        <a
                            key={action.name}
                            href={action.href}
                            className={`p-4 rounded-xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] hover:border-${action.color}-500/20 transition-all duration-300 text-center`}
                        >
                            <span className="text-white/70 text-sm font-medium">{action.name}</span>
                        </a>
                    ))}
                </div>
            </div>
        </div>
    );
}
