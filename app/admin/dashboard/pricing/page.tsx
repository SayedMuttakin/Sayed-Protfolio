"use client";

import { useState, useEffect } from "react";

interface PricingPlan {
    id: number;
    name: string;
    price: string;
    period: string;
    description: string;
    features: string[];
    highlighted: number;
    badge: string;
    cta_text: string;
    sort_order: number;
}

export default function PricingAdmin() {
    const [plans, setPlans] = useState<PricingPlan[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<PricingPlan | null>(null);
    const [form, setForm] = useState({ name: "", price: "", period: "per project", description: "", features: [""], highlighted: false, badge: "", cta_text: "Get Started", sort_order: "0" });
    const [loading, setLoading] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : "";

    const fetchPlans = async () => {
        const res = await fetch("/api/pricing");
        setPlans(await res.json());
    };

    useEffect(() => { fetchPlans(); }, []);

    const openAdd = () => {
        setEditing(null);
        setForm({ name: "", price: "", period: "per project", description: "", features: [""], highlighted: false, badge: "", cta_text: "Get Started", sort_order: "0" });
        setShowModal(true);
    };

    const openEdit = (p: PricingPlan) => {
        setEditing(p);
        setForm({
            name: p.name, price: p.price, period: p.period, description: p.description,
            features: p.features.length ? p.features : [""],
            highlighted: !!p.highlighted, badge: p.badge, cta_text: p.cta_text, sort_order: String(p.sort_order),
        });
        setShowModal(true);
    };

    const addFeature = () => setForm({ ...form, features: [...form.features, ""] });
    const removeFeature = (i: number) => setForm({ ...form, features: form.features.filter((_, idx) => idx !== i) });
    const updateFeature = (i: number, val: string) => {
        const f = [...form.features]; f[i] = val; setForm({ ...form, features: f });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); setLoading(true);
        const body = { ...form, features: form.features.filter(f => f.trim()), sort_order: parseInt(form.sort_order) || 0 };

        await fetch(editing ? `/api/admin/pricing/${editing.id}` : "/api/admin/pricing", {
            method: editing ? "PUT" : "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify(body),
        });
        setShowModal(false); setLoading(false); fetchPlans();
    };

    const handleDelete = async (id: number) => {
        await fetch(`/api/admin/pricing/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
        setDeleteId(null); fetchPlans();
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white">Pricing Plans</h1>
                    <p className="text-white/40 mt-1">Manage your pricing packages</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-violet-500 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
                    Add Plan
                </button>
            </div>

            <div className="grid gap-4">
                {plans.map((plan) => (
                    <div key={plan.id} className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5 hover:border-white/[0.1] transition-all">
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3">
                                <h3 className="text-white font-semibold text-lg">{plan.name}</h3>
                                {plan.badge && <span className="text-xs bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full">{plan.badge}</span>}
                                {plan.highlighted ? <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">Highlighted</span> : null}
                            </div>
                            <p className="text-white/60 text-2xl font-bold mt-1">{plan.price} <span className="text-white/30 text-sm font-normal">/ {plan.period}</span></p>
                            <p className="text-white/30 text-xs mt-1">{plan.features.length} features</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <button onClick={() => openEdit(plan)} className="p-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white/60 hover:text-purple-400 hover:border-purple-500/20 transition-all">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>
                            </button>
                            <button onClick={() => setDeleteId(plan.id)} className="p-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white/60 hover:text-red-400 hover:border-red-500/20 transition-all">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {deleteId !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-[#1A0B2E] border border-white/[0.08] rounded-2xl p-8 max-w-sm w-full text-center">
                        <h3 className="text-xl font-bold text-white mb-2">Delete Plan?</h3>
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
                        <h3 className="text-2xl font-bold text-white mb-6">{editing ? "Edit Plan" : "Add Plan"}</h3>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Plan Name</label>
                                    <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" />
                                </div>
                                <div>
                                    <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Price</label>
                                    <input type="text" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" placeholder="$299" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Period</label>
                                    <input type="text" value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" />
                                </div>
                                <div>
                                    <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">CTA Button Text</label>
                                    <input type="text" value={form.cta_text} onChange={(e) => setForm({ ...form, cta_text: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Description</label>
                                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all resize-none" />
                            </div>
                            <div>
                                <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Features</label>
                                {form.features.map((f, i) => (
                                    <div key={i} className="flex gap-2 mb-2">
                                        <input type="text" value={f} onChange={(e) => updateFeature(i, e.target.value)} className="flex-1 px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" placeholder={`Feature ${i + 1}`} />
                                        {form.features.length > 1 && (
                                            <button type="button" onClick={() => removeFeature(i)} className="p-3 rounded-xl border border-white/[0.08] text-red-400 hover:bg-red-500/10 transition-all">
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button type="button" onClick={addFeature} className="text-purple-400 text-sm hover:text-purple-300 transition-colors mt-1">+ Add feature</button>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Badge (optional)</label>
                                    <input type="text" value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" placeholder="Most Popular" />
                                </div>
                                <div>
                                    <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Sort Order</label>
                                    <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all" />
                                </div>
                            </div>
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" checked={form.highlighted} onChange={(e) => setForm({ ...form, highlighted: e.target.checked })} className="w-5 h-5 rounded-lg border-2 border-white/20 bg-white/5 checked:bg-purple-500 checked:border-purple-500 transition-all" />
                                <span className="text-white/60 text-sm">Highlighted (featured plan)</span>
                            </label>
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
