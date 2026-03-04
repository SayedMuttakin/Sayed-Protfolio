"use client";

import { useState, useEffect } from "react";

export default function ContactAdmin() {
    const [form, setForm] = useState({ email: "", location: "", availability: "" });
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : "";

    useEffect(() => {
        fetch("/api/contact").then(r => r.json()).then(data => {
            if (data) setForm({ email: data.email || "", location: data.location || "", availability: data.availability || "" });
        });
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        await fetch("/api/admin/contact", {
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
                <h1 className="text-3xl font-bold text-white">Contact Settings</h1>
                <p className="text-white/40 mt-1">Edit your contact information</p>
            </div>

            <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
                <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 space-y-5">
                    <div>
                        <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Email Address</label>
                        <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" placeholder="your@email.com" />
                    </div>
                    <div>
                        <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Location</label>
                        <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" placeholder="Bangladesh" />
                    </div>
                    <div>
                        <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Availability Status</label>
                        <select value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all">
                            <option value="Open for Work" className="bg-[#1A0B2E]">Open for Work</option>
                            <option value="Not Available" className="bg-[#1A0B2E]">Not Available</option>
                            <option value="Freelancing" className="bg-[#1A0B2E]">Freelancing</option>
                        </select>
                    </div>
                </div>
                <button type="submit" disabled={saving} className={`px-8 py-3.5 rounded-xl font-bold text-sm transition-all duration-300 ${saved ? "bg-green-500/20 border border-green-500/30 text-green-400" : "bg-gradient-to-r from-purple-600 to-violet-500 text-white hover:shadow-lg hover:shadow-purple-500/30"} disabled:opacity-50`}>
                    {saving ? "Saving..." : saved ? "✓ Saved!" : "Save Changes"}
                </button>
            </form>
        </div>
    );
}
