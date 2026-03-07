"use client";

import { useState, useEffect } from "react";

interface Message {
    id: number;
    name: string;
    email: string;
    subject: string;
    message: string;
    is_read: number;
    created_at: string;
}

interface Inquiry {
    id: number;
    name: string;
    email: string;
    phone: string;
    plan_name: string;
    message: string;
    is_read: number;
    created_at: string;
}

export default function MessagesPage() {
    const [tab, setTab] = useState<"messages" | "inquiries">("messages");
    const [messages, setMessages] = useState<Message[]>([]);
    const [inquiries, setInquiries] = useState<Inquiry[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState<number | null>(null);

    const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
    const headers = { Authorization: `Bearer ${token}` };

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [msgRes, inqRes] = await Promise.all([
                fetch("/api/admin/messages", { headers }),
                fetch("/api/admin/inquiries", { headers }),
            ]);
            const msgData = await msgRes.json();
            const inqData = await inqRes.json();
            if (Array.isArray(msgData)) setMessages(msgData);
            if (Array.isArray(inqData)) setInquiries(inqData);
        } catch { /* ignore */ }
        setLoading(false);
    };

    const markAsRead = async (type: "messages" | "inquiries", id: number) => {
        await fetch(`/api/admin/${type}/${id}/read`, { method: "PUT", headers });
        fetchData();
    };

    const handleDelete = async (type: "messages" | "inquiries", id: number) => {
        if (!confirm("Delete this item?")) return;
        await fetch(`/api/admin/${type}/${id}`, { method: "DELETE", headers });
        fetchData();
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const mins = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (mins < 1) return "Just now";
        if (mins < 60) return `${mins}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    };

    const unreadMessages = messages.filter(m => !m.is_read).length;
    const unreadInquiries = inquiries.filter(i => !i.is_read).length;

    return (
        <div>
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Messages & Inquiries</h1>
                <p className="text-white/40 text-sm">View contact form submissions and pricing plan inquiries</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6">
                <button
                    onClick={() => setTab("messages")}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${tab === "messages" ? "bg-purple-500/20 text-purple-400 border border-purple-500/30" : "text-white/50 hover:text-white/70 bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06]"}`}
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>
                    Messages
                    {unreadMessages > 0 && <span className="bg-purple-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">{unreadMessages}</span>}
                </button>
                <button
                    onClick={() => setTab("inquiries")}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${tab === "inquiries" ? "bg-purple-500/20 text-purple-400 border border-purple-500/30" : "text-white/50 hover:text-white/70 bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06]"}`}
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" /></svg>
                    Pricing Inquiries
                    {unreadInquiries > 0 && <span className="bg-violet-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">{unreadInquiries}</span>}
                </button>
            </div>

            {loading ? (
                <div className="text-center py-20 text-white/30">Loading...</div>
            ) : tab === "messages" ? (
                /* MESSAGES TAB */
                messages.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>
                        </div>
                        <p className="text-white/30 text-sm">No messages yet</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`rounded-2xl border transition-all duration-200 ${msg.is_read ? "bg-white/[0.02] border-white/[0.06]" : "bg-purple-500/[0.04] border-purple-500/20"}`}>
                                <div className="flex items-start justify-between p-5 cursor-pointer" onClick={() => { setExpandedId(expandedId === msg.id ? null : msg.id); if (!msg.is_read) markAsRead("messages", msg.id); }}>
                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold ${msg.is_read ? "bg-white/[0.06] text-white/40" : "bg-purple-500/20 text-purple-400"}`}>
                                            {msg.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className={`text-sm font-semibold truncate ${msg.is_read ? "text-white/60" : "text-white"}`}>{msg.name}</h3>
                                                {!msg.is_read && <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0"></span>}
                                            </div>
                                            <p className={`text-xs truncate ${msg.is_read ? "text-white/30" : "text-white/50"}`}>{msg.subject || "No subject"} — {msg.message.substring(0, 80)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 shrink-0 ml-4">
                                        <span className="text-[11px] text-white/30">{formatDate(msg.created_at)}</span>
                                        <button onClick={(e) => { e.stopPropagation(); handleDelete("messages", msg.id); }} className="text-white/20 hover:text-red-400 transition-colors">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                                        </button>
                                    </div>
                                </div>
                                {expandedId === msg.id && (
                                    <div className="px-5 pb-5 border-t border-white/[0.06] pt-4">
                                        <div className="grid grid-cols-2 gap-4 mb-4">
                                            <div><span className="text-[11px] text-white/30 uppercase tracking-wider">Email</span><p className="text-sm text-purple-400 mt-1"><a href={`mailto:${msg.email}`}>{msg.email}</a></p></div>
                                            <div><span className="text-[11px] text-white/30 uppercase tracking-wider">Subject</span><p className="text-sm text-white/60 mt-1">{msg.subject || "N/A"}</p></div>
                                        </div>
                                        <div><span className="text-[11px] text-white/30 uppercase tracking-wider">Message</span><p className="text-sm text-white/70 mt-2 whitespace-pre-wrap leading-relaxed bg-white/[0.03] rounded-xl p-4 border border-white/[0.06]">{msg.message}</p></div>
                                        <div className="mt-4 flex gap-2">
                                            <a href={`mailto:${msg.email}`} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-500/20 text-purple-400 text-xs font-medium hover:bg-purple-500/30 transition-colors">
                                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>
                                                Reply
                                            </a>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )
            ) : (
                /* INQUIRIES TAB */
                inquiries.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75" /></svg>
                        </div>
                        <p className="text-white/30 text-sm">No pricing inquiries yet</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {inquiries.map((inq) => (
                            <div key={inq.id} className={`rounded-2xl border transition-all duration-200 ${inq.is_read ? "bg-white/[0.02] border-white/[0.06]" : "bg-violet-500/[0.04] border-violet-500/20"}`}>
                                <div className="flex items-start justify-between p-5 cursor-pointer" onClick={() => { setExpandedId(expandedId === inq.id + 10000 ? null : inq.id + 10000); if (!inq.is_read) markAsRead("inquiries", inq.id); }}>
                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold ${inq.is_read ? "bg-white/[0.06] text-white/40" : "bg-violet-500/20 text-violet-400"}`}>
                                            {inq.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className={`text-sm font-semibold truncate ${inq.is_read ? "text-white/60" : "text-white"}`}>{inq.name}</h3>
                                                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-400">{inq.plan_name}</span>
                                                {!inq.is_read && <span className="w-2 h-2 rounded-full bg-violet-500 shrink-0"></span>}
                                            </div>
                                            <p className={`text-xs truncate ${inq.is_read ? "text-white/30" : "text-white/50"}`}>{inq.email} {inq.phone ? `• ${inq.phone}` : ""}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 shrink-0 ml-4">
                                        <span className="text-[11px] text-white/30">{formatDate(inq.created_at)}</span>
                                        <button onClick={(e) => { e.stopPropagation(); handleDelete("inquiries", inq.id); }} className="text-white/20 hover:text-red-400 transition-colors">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                                        </button>
                                    </div>
                                </div>
                                {expandedId === inq.id + 10000 && (
                                    <div className="px-5 pb-5 border-t border-white/[0.06] pt-4">
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                                            <div><span className="text-[11px] text-white/30 uppercase tracking-wider">Email</span><p className="text-sm text-purple-400 mt-1"><a href={`mailto:${inq.email}`}>{inq.email}</a></p></div>
                                            <div><span className="text-[11px] text-white/30 uppercase tracking-wider">Phone</span><p className="text-sm text-white/60 mt-1">{inq.phone || "N/A"}</p></div>
                                            <div><span className="text-[11px] text-white/30 uppercase tracking-wider">Plan</span><p className="text-sm text-purple-400 mt-1 font-medium">{inq.plan_name}</p></div>
                                            <div><span className="text-[11px] text-white/30 uppercase tracking-wider">Date</span><p className="text-sm text-white/60 mt-1">{new Date(inq.created_at).toLocaleString()}</p></div>
                                        </div>
                                        {inq.message && (
                                            <div><span className="text-[11px] text-white/30 uppercase tracking-wider">Message</span><p className="text-sm text-white/70 mt-2 whitespace-pre-wrap leading-relaxed bg-white/[0.03] rounded-xl p-4 border border-white/[0.06]">{inq.message}</p></div>
                                        )}
                                        <div className="mt-4 flex gap-2">
                                            <a href={`mailto:${inq.email}`} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-500/20 text-purple-400 text-xs font-medium hover:bg-purple-500/30 transition-colors">
                                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>
                                                Reply
                                            </a>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )
            )}
        </div>
    );
}
