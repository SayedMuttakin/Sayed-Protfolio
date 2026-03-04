"use client";

import { useState, useEffect } from "react";

export default function AboutAdmin() {
    const [form, setForm] = useState({ main_text: "", sub_text: "" });
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : "";

    useEffect(() => {
        fetch("/api/about").then(r => r.json()).then(data => {
            if (data) setForm({ main_text: data.main_text || "", sub_text: data.sub_text || "" });
        });
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        await fetch("/api/admin/about", {
            method: "PUT",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify(form),
        });
        setSaving(false); setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">About Section</h1>
                <p className="text-white/40 mt-1">Edit your about section content</p>
            </div>

            <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
                <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 space-y-5">
                    <div>
                        <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Main Text</label>
                        <textarea value={form.main_text} onChange={(e) => setForm({ ...form, main_text: e.target.value })} rows={3} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all resize-none" placeholder="I'm currently looking to join a dynamic tech team" />
                    </div>
                    <div>
                        <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Sub Text</label>
                        <textarea value={form.sub_text} onChange={(e) => setForm({ ...form, sub_text: e.target.value })} rows={3} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all resize-none" placeholder="focused on building scalable solutions..." />
                    </div>
                </div>
                <button type="submit" disabled={saving} className={`px-8 py-3.5 rounded-xl font-bold text-sm transition-all duration-300 ${saved ? "bg-green-500/20 border border-green-500/30 text-green-400" : "bg-gradient-to-r from-purple-600 to-violet-500 text-white hover:shadow-lg hover:shadow-purple-500/30"} disabled:opacity-50`}>
                    {saving ? "Saving..." : saved ? "✓ Saved!" : "Save Changes"}
                </button>
            </form>
        </div>
    );
}
