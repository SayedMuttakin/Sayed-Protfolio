"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface PricingPlan {
    id: number;
    name: string;
    price: string;
    period: string;
    description: string;
    features: string[];
    highlighted: number;
    badge?: string;
    cta_text: string;
}

function CheckIcon() {
    return (
        <svg className="w-5 h-5 text-green-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
    );
}

function StarIcon() {
    return (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
    );
}

function AnimatedPrice({ price, isVisible }: { price: string; isVisible: boolean }) {
    const [displayPrice, setDisplayPrice] = useState(0);
    const numericPrice = parseInt(price.replace(/[^0-9]/g, ""));

    useEffect(() => {
        if (!isVisible) return;
        let start = 0;
        const end = numericPrice;
        const duration = 1200;
        const stepTime = duration / end;
        const timer = setInterval(() => {
            start += Math.ceil(end / 40);
            if (start >= end) { start = end; clearInterval(timer); }
            setDisplayPrice(start);
        }, stepTime);
        return () => clearInterval(timer);
    }, [isVisible, numericPrice]);

    return <span>{isVisible ? `$${displayPrice}` : "$0"}</span>;
}

const defaultIconMap: Record<string, React.ReactNode> = {
    "Starter": (
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 flex items-center justify-center">
            <svg className="w-7 h-7 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" /></svg>
        </div>
    ),
    "Professional": (
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500/20 to-violet-500/20 border border-purple-500/30 flex items-center justify-center">
            <svg className="w-7 h-7 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" /></svg>
        </div>
    ),
    "Enterprise": (
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center">
            <svg className="w-7 h-7 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" /></svg>
        </div>
    ),
};

function getIcon(name: string, index: number) {
    if (defaultIconMap[name]) return defaultIconMap[name];
    const colors = [
        { bg: "from-blue-500/20 to-cyan-500/20", border: "border-blue-500/30", text: "text-blue-400" },
        { bg: "from-purple-500/20 to-violet-500/20", border: "border-purple-500/30", text: "text-purple-400" },
        { bg: "from-amber-500/20 to-orange-500/20", border: "border-amber-500/30", text: "text-amber-400" },
    ];
    const c = colors[index % colors.length];
    return (
        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${c.bg} border ${c.border} flex items-center justify-center`}>
            <svg className={`w-7 h-7 ${c.text}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" /></svg>
        </div>
    );
}

// Inquiry Modal Component
function InquiryModal({ plan, onClose }: { plan: PricingPlan; onClose: () => void }) {
    const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSending(true);
        try {
            const res = await fetch("/api/pricing/inquiry", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...form, plan_name: plan.name }),
            });
            const data = await res.json();
            if (data.success) {
                setSent(true);
                setTimeout(() => onClose(), 2500);
            }
        } catch { /* ignore */ }
        finally { setSending(false); }
    };

    return (
        <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>

            {/* Modal */}
            <motion.div
                className="relative w-full max-w-md bg-[#1A0B2E] border border-purple-500/20 rounded-2xl p-8 shadow-2xl shadow-purple-900/30"
                initial={{ scale: 0.85, y: 40, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.85, y: 40, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
                {/* Close button */}
                <button onClick={onClose} className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>

                {sent ? (
                    <motion.div className="text-center py-8" initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
                        <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Inquiry Sent!</h3>
                        <p className="text-white/50 text-sm">We&apos;ll get back to you within 24 hours.</p>
                    </motion.div>
                ) : (
                    <>
                        <div className="mb-6">
                            <div className="inline-block bg-purple-500/20 text-purple-300 text-xs font-bold px-3 py-1 rounded-full mb-3">{plan.name} Plan</div>
                            <h3 className="text-2xl font-bold text-white">Get Started Today</h3>
                            <p className="text-white/50 text-sm mt-1">Fill in your details and we&apos;ll reach out to discuss your project.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <input type="text" placeholder="Your Name *" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-white/[0.05] border border-white/10 text-white text-sm outline-none focus:border-purple-500/50 focus:bg-white/[0.08] transition-all placeholder-white/30" />
                            <input type="email" placeholder="Your Email *" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-white/[0.05] border border-white/10 text-white text-sm outline-none focus:border-purple-500/50 focus:bg-white/[0.08] transition-all placeholder-white/30" />
                            <input type="tel" placeholder="Phone Number (Optional)" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-white/[0.05] border border-white/10 text-white text-sm outline-none focus:border-purple-500/50 focus:bg-white/[0.08] transition-all placeholder-white/30" />
                            <textarea placeholder="Tell us about your project..." value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} rows={3} className="w-full px-4 py-3 rounded-xl bg-white/[0.05] border border-white/10 text-white text-sm outline-none focus:border-purple-500/50 focus:bg-white/[0.08] transition-all resize-none placeholder-white/30" />

                            <button
                                type="submit"
                                disabled={sending}
                                className="w-full py-3.5 rounded-xl font-bold text-base bg-gradient-to-r from-purple-600 to-violet-500 text-white shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                            >
                                {sending ? (
                                    <><svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg> Sending...</>
                                ) : (
                                    <><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg> Submit Inquiry</>
                                )}
                            </button>
                        </form>
                    </>
                )}
            </motion.div>
        </motion.div>
    );
}

export default function Pricing(): React.JSX.Element {
    const [isVisible, setIsVisible] = useState(false);
    const [hoveredCard, setHoveredCard] = useState<number | null>(null);
    const [plans, setPlans] = useState<PricingPlan[]>([]);
    const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
    const sectionRef = useRef<HTMLElement>(null);

    useEffect(() => {
        fetch("/api/pricing")
            .then(r => r.json())
            .then(data => { if (Array.isArray(data)) setPlans(data); })
            .catch(() => { });
    }, []);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
            { threshold: 0.15 }
        );
        if (sectionRef.current) observer.observe(sectionRef.current);
        return () => observer.disconnect();
    }, []);

    return (
        <section ref={sectionRef} id="pricing" className="py-24 px-6 bg-[#110720] relative overflow-hidden">
            <div className="absolute top-1/4 -left-40 w-80 h-80 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-1/4 -right-40 w-80 h-80 bg-violet-600/10 rounded-full blur-[120px] pointer-events-none"></div>

            <div className="container mx-auto max-w-6xl relative z-10">
                <motion.div className="text-center mb-20" initial={{ opacity: 0, y: 40 }} animate={isVisible ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
                    <motion.div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-5 py-2 mb-6" initial={{ opacity: 0, scale: 0.8 }} animate={isVisible ? { opacity: 1, scale: 1 } : {}} transition={{ delay: 0.1, duration: 0.5 }}>
                        <StarIcon />
                        <span className="text-purple-300 text-sm font-medium tracking-wider uppercase">Pricing Plans</span>
                    </motion.div>
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-5">
                        Invest in Your{" "}
                        <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-purple-500 bg-clip-text text-transparent">Digital Future</span>
                    </h2>
                    <p className="text-lg text-white/50 max-w-2xl mx-auto leading-relaxed">
                        Transparent pricing for quality work. Every package includes clean code, modern design, and dedicated support.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
                    {plans.map((plan, index) => (
                        <motion.div
                            key={plan.id}
                            initial={{ opacity: 0, y: 80, scale: 0.9 }}
                            animate={isVisible ? { opacity: 1, y: 0, scale: 1 } : {}}
                            transition={{ duration: 0.7, delay: index * 0.2, ease: [0.22, 1, 0.36, 1] }}
                            whileHover={{ y: -12, scale: 1.03, transition: { duration: 0.3 } }}
                            onMouseEnter={() => setHoveredCard(index)}
                            onMouseLeave={() => setHoveredCard(null)}
                            className={`relative group rounded-3xl p-[1px] ${plan.highlighted ? "md:-mt-4 md:mb-4" : ""}`}
                        >
                            <div className={`absolute inset-0 rounded-3xl transition-opacity duration-500 ${plan.highlighted || hoveredCard === index ? "opacity-100" : "opacity-0"}`} style={{ background: plan.highlighted ? "linear-gradient(135deg, #7c3aed, #a855f7, #7c3aed)" : "linear-gradient(135deg, rgba(124,58,237,0.5), rgba(168,85,247,0.5), rgba(124,58,237,0.5))" }}></div>

                            <div className={`relative h-full rounded-3xl p-8 lg:p-10 flex flex-col transition-all duration-500 ${plan.highlighted ? "bg-gradient-to-b from-[#1E0A3C] to-[#140826]" : "bg-[#160B2C] hover:bg-[#1A0D33]"} ${!plan.highlighted ? "border border-white/5" : ""}`}>
                                {plan.badge && (
                                    <motion.div className="absolute -top-4 left-1/2 -translate-x-1/2" initial={{ opacity: 0, y: -10, scale: 0.8 }} animate={isVisible ? { opacity: 1, y: 0, scale: 1 } : {}} transition={{ delay: 0.5, duration: 0.4 }}>
                                        <div className="bg-gradient-to-r from-purple-600 to-violet-500 text-white text-xs font-bold px-5 py-1.5 rounded-full shadow-lg shadow-purple-500/30 uppercase tracking-wider">{plan.badge}</div>
                                    </motion.div>
                                )}

                                <div className="mb-6">
                                    <motion.div className="mb-5" animate={{ scale: hoveredCard === index ? 1.1 : 1 }} transition={{ duration: 0.3 }}>
                                        {getIcon(plan.name, index)}
                                    </motion.div>
                                    <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                                    <p className="text-white/40 text-sm leading-relaxed">{plan.description}</p>
                                </div>

                                <div className="mb-8 pb-8 border-b border-white/10">
                                    <div className="flex items-end gap-2">
                                        <span className="text-5xl lg:text-6xl font-extrabold text-white tracking-tight"><AnimatedPrice price={plan.price} isVisible={isVisible} /></span>
                                        <span className="text-white/40 text-base mb-2">/{plan.period}</span>
                                    </div>
                                </div>

                                <ul className="space-y-4 mb-10 flex-grow">
                                    {plan.features.map((feature, i) => (
                                        <motion.li key={i} className="flex items-start gap-3 text-sm" initial={{ opacity: 0, x: -20 }} animate={isVisible ? { opacity: 1, x: 0 } : {}} transition={{ delay: index * 0.2 + i * 0.08, duration: 0.4 }}>
                                            <CheckIcon />
                                            <span className="text-white/70 leading-relaxed">{feature}</span>
                                        </motion.li>
                                    ))}
                                </ul>

                                <motion.button
                                    onClick={() => setSelectedPlan(plan)}
                                    whileHover={{ scale: 1.03, boxShadow: plan.highlighted ? "0 15px 35px rgba(139,92,246,0.4)" : "none" }}
                                    whileTap={{ scale: 0.97 }}
                                    className={`w-full py-4 rounded-2xl font-bold text-base transition-all duration-300 ${plan.highlighted ? "bg-gradient-to-r from-purple-600 to-violet-500 text-white shadow-lg shadow-purple-500/30" : "bg-white/5 text-white border border-white/10 hover:bg-white/10 hover:border-purple-500/30"}`}
                                >
                                    {plan.cta_text}
                                </motion.button>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <motion.div className="text-center mt-16" initial={{ opacity: 0, y: 20 }} animate={isVisible ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.8, duration: 0.6 }}>
                    <p className="text-white/40 text-sm">
                        All prices are in USD. Need something custom?{" "}
                        <a href="#contact" className="text-purple-400 hover:text-purple-300 underline underline-offset-4 transition-colors font-medium">Let&apos;s talk</a>
                    </p>
                </motion.div>
            </div>

            {/* Inquiry Modal */}
            <AnimatePresence>
                {selectedPlan && <InquiryModal plan={selectedPlan} onClose={() => setSelectedPlan(null)} />}
            </AnimatePresence>
        </section>
    );
}
