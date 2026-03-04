"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";

interface Experience {
    id: number;
    title: string;
    description: string;
    icon: string;
    link: string;
    sort_order: number;
}

export default function ExperiencesAdmin() {
    const [items, setItems] = useState<Experience[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<Experience | null>(null);
    const [form, setForm] = useState({ title: "", description: "", link: "", sort_order: "0" });
    const [iconFile, setIconFile] = useState<File | null>(null);
    const [iconPreview, setIconPreview] = useState("");
    const [loading, setLoading] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : "";

    const fetchItems = async () => {
        const res = await fetch("/api/experiences");
        setItems(await res.json());
    };

    useEffect(() => { fetchItems(); }, []);

    const openAdd = () => {
        setEditing(null); setForm({ title: "", description: "", link: "", sort_order: "0" });
        setIconFile(null); setIconPreview(""); setShowModal(true);
    };

    const openEdit = (e: Experience) => {
        setEditing(e); setForm({ title: e.title, description: e.description, link: e.link, sort_order: String(e.sort_order) });
        setIconFile(null); setIconPreview(e.icon); setShowModal(true);
    };

    const handleSubmit = async (ev: React.FormEvent) => {
        ev.preventDefault(); setLoading(true);
        const fd = new FormData();
        fd.append("title", form.title); fd.append("description", form.description);
        fd.append("link", form.link); fd.append("sort_order", form.sort_order);
        if (iconFile) fd.append("icon", iconFile);

        await fetch(editing ? `/api/admin/experiences/${editing.id}` : "/api/admin/experiences", {
            method: editing ? "PUT" : "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: fd,
        });
        setShowModal(false); setLoading(false); fetchItems();
    };

    const handleDelete = async (id: number) => {
        await fetch(`/api/admin/experiences/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
        setDeleteId(null); fetchItems();
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white">Experience</h1>
                    <p className="text-white/40 mt-1">Manage your work experience cards</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-violet-500 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                    Add Experience
                </button>
            </div>

            <div className="grid gap-4">
                {items.map((item) => (
                    <div key={item.id} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5 hover:border-white/[0.1] transition-all">
                        <div className="w-20 h-20 rounded-xl overflow-hidden bg-white/[0.05] shrink-0">
                            {item.icon && <Image src={item.icon} alt={item.title} width={80} height={80} className="w-full h-full object-contain" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="text-white font-semibold truncate">{item.title}</h3>
                            <p className="text-white/40 text-sm mt-1 line-clamp-2">{item.description}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <button onClick={() => openEdit(item)} className="p-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white/60 hover:text-purple-400 hover:border-purple-500/20 transition-all">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>
                            </button>
                            <button onClick={() => setDeleteId(item.id)} className="p-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white/60 hover:text-red-400 hover:border-red-500/20 transition-all">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                            </button>
                        </div>
                    </div>
                ))}
                {items.length === 0 && <div className="text-center py-16 text-white/30 text-sm">No experience cards yet.</div>}
            </div>

            {deleteId !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-[#1A0B2E] border border-white/[0.08] rounded-2xl p-8 max-w-sm w-full text-center">
                        <h3 className="text-xl font-bold text-white mb-2">Delete Experience?</h3>
                        <p className="text-white/40 text-sm mb-6">This action cannot be undone.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteId(null)} className="flex-1 py-3 rounded-xl border border-white/[0.08] text-white/60 text-sm font-medium hover:bg-white/[0.04] transition-all">Cancel</button>
                            <button onClick={() => handleDelete(deleteId)} className="flex-1 py-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm font-bold hover:bg-red-500/30 transition-all">Delete</button>
                        </div>
                    </div>
                </div>
            )}

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-[#1A0B2E] border border-white/[0.08] rounded-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
                        <h3 className="text-2xl font-bold text-white mb-6">{editing ? "Edit Experience" : "Add Experience"}</h3>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Title</label>
                                <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" placeholder="Experience title" />
                            </div>
                            <div>
                                <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Description</label>
                                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required rows={3} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all resize-none" placeholder="Description" />
                            </div>
                            <div>
                                <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Link</label>
                                <input type="text" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" placeholder="https://example.com" />
                            </div>
                            <div>
                                <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Sort Order</label>
                                <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" />
                            </div>
                            <div>
                                <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Icon Image</label>
                                <input ref={fileRef} type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setIconFile(f); setIconPreview(URL.createObjectURL(f)); } }} className="hidden" />
                                <button type="button" onClick={() => fileRef.current?.click()} className="w-full px-4 py-3 bg-white/[0.04] border border-dashed border-white/[0.15] rounded-xl text-white/40 text-sm hover:border-purple-500/30 hover:text-purple-400 transition-all">
                                    {iconFile ? iconFile.name : "Click to upload icon"}
                                </button>
                                {iconPreview && <div className="mt-3 w-20 h-20 rounded-xl overflow-hidden bg-white/[0.03]"><Image src={iconPreview} alt="Preview" width={80} height={80} className="w-full h-full object-contain" /></div>}
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 rounded-xl border border-white/[0.08] text-white/60 text-sm font-medium hover:bg-white/[0.04] transition-all">Cancel</button>
                                <button type="submit" disabled={loading} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-violet-500 text-white text-sm font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all disabled:opacity-50">
                                    {loading ? "Saving..." : editing ? "Update" : "Create"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
