"use client";

import { useState, useEffect } from "react";

interface BannerData {
    name: string;
    titles: string[];
    subtitle: string;
    heading: string;
    tagline: string;
    company: string;
    bio: string;
}

export default function BannerAdmin() {
    const [form, setForm] = useState<BannerData>({
        name: "", titles: [""], subtitle: "", heading: "", tagline: "", company: "", bio: "",
    });
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : "";

    useEffect(() => {
        fetch("/api/banner").then(r => r.json()).then(data => {
            if (data && data.name) setForm({ ...data, titles: data.titles || [""] });
        });
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); setSaving(true);
        await fetch("/api/admin/banner", {
            method: "PUT",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify(form),
        });
        setSaving(false); setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const addTitle = () => setForm({ ...form, titles: [...form.titles, ""] });
    const removeTitle = (i: number) => setForm({ ...form, titles: form.titles.filter((_, idx) => idx !== i) });
    const updateTitle = (i: number, val: string) => {
        const t = [...form.titles]; t[i] = val; setForm({ ...form, titles: t });
    };

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">Banner Settings</h1>
                <p className="text-white/40 mt-1">Edit your hero section content</p>
            </div>

            <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
                <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 space-y-5">
                    <div>
                        <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Your Name</label>
                        <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" />
                    </div>

                    <div>
                        <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Typing Animation Texts</label>
                        {form.titles.map((t, i) => (
                            <div key={i} className="flex gap-2 mb-2">
                                <input type="text" value={t} onChange={(e) => updateTitle(i, e.target.value)} className="flex-1 px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" placeholder={`Text ${i + 1}`} />
                                {form.titles.length > 1 && (
                                    <button type="button" onClick={() => removeTitle(i)} className="p-3 rounded-xl border border-white/[0.08] text-red-400 hover:bg-red-500/10 transition-all">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                                    </button>
                                )}
                            </div>
                        ))}
                        <button type="button" onClick={addTitle} className="text-purple-400 text-sm hover:text-purple-300 transition-colors mt-1">+ Add another text</button>
                    </div>

                    <div>
                        <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Subtitle</label>
                        <input type="text" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" placeholder="A Developer who" />
                    </div>

                    <div>
                        <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Main Heading</label>
                        <input type="text" value={form.heading} onChange={(e) => setForm({ ...form, heading: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" placeholder="Builds Scalable Web Apps..." />
                    </div>

                    <div>
                        <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Tagline</label>
                        <input type="text" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" />
                    </div>

                    <div>
                        <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Company / Status</label>
                        <input type="text" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" placeholder="Self-Employed" />
                    </div>

                    <div>
                        <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Bio</label>
                        <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={4} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all resize-none" />
                    </div>
                </div>

                <button type="submit" disabled={saving} className={`px-8 py-3.5 rounded-xl font-bold text-sm transition-all duration-300 ${saved ? "bg-green-500/20 border border-green-500/30 text-green-400" : "bg-gradient-to-r from-purple-600 to-violet-500 text-white hover:shadow-lg hover:shadow-purple-500/30"} disabled:opacity-50`}>
                    {saving ? "Saving..." : saved ? "✓ Saved!" : "Save Changes"}
                </button>
            </form>
        </div>
    );
}
