"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface ContactData {
    email: string;
    location: string;
    availability: string;
}

export default function Contact(): React.JSX.Element {
    const [isVisible, setIsVisible] = useState(false);
    const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
    const [focusedField, setFocusedField] = useState<string | null>(null);
    const [submitted, setSubmitted] = useState(false);
    const [contactInfo, setContactInfo] = useState<ContactData>({ email: "sayedhossen366@gmail.com", location: "Bangladesh", availability: "Open for Work" });
    const sectionRef = useRef<HTMLElement>(null);

    useEffect(() => {
        fetch("/api/contact")
            .then(r => r.json())
            .then(data => { if (data && data.email) setContactInfo(data); })
            .catch(() => { });
    }, []);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
            { threshold: 0.1 }
        );
        if (sectionRef.current) observer.observe(sectionRef.current);
        return () => observer.disconnect();
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const mailtoLink = `mailto:${contactInfo.email}?subject=${encodeURIComponent(formData.subject || "Portfolio Inquiry")}&body=${encodeURIComponent(`Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`)}`;
        window.open(mailtoLink, "_blank");
        setSubmitted(true);
        setTimeout(() => {
            setSubmitted(false);
            setFormData({ name: "", email: "", subject: "", message: "" });
        }, 3000);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const contactCards = [
        {
            title: "Email",
            value: contactInfo.email,
            href: `mailto:${contactInfo.email}`,
            isLink: true,
            iconBg: "from-purple-500/20 to-violet-500/20",
            iconBorder: "border-purple-500/30",
            iconColor: "text-purple-400",
            icon: <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />,
        },
        {
            title: "Location",
            value: contactInfo.location,
            isLink: false,
            iconBg: "from-green-500/20 to-emerald-500/20",
            iconBorder: "border-green-500/30",
            iconColor: "text-green-400",
            icon: <><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /></>,
        },
        {
            title: "Availability",
            value: contactInfo.availability,
            isLink: false,
            showPing: true,
            iconBg: "from-blue-500/20 to-cyan-500/20",
            iconBorder: "border-blue-500/30",
            iconColor: "text-blue-400",
            icon: <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />,
        },
    ];

    return (
        <section
            ref={sectionRef}
            id="contact"
            className="py-24 px-6 bg-[#110720] relative overflow-hidden"
        >
            {/* Background Glows */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/8 rounded-full blur-[150px] pointer-events-none"></div>
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-violet-600/8 rounded-full blur-[150px] pointer-events-none"></div>

            <div className="container mx-auto max-w-6xl relative z-10">
                {/* Section Header */}
                <motion.div
                    className="text-center mb-16"
                    initial={{ opacity: 0, y: 40 }}
                    animate={isVisible ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                >
                    <motion.div
                        className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-5 py-2 mb-6"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={isVisible ? { opacity: 1, scale: 1 } : {}}
                        transition={{ delay: 0.1, duration: 0.5 }}
                    >
                        <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                        </svg>
                        <span className="text-purple-300 text-sm font-medium tracking-wider uppercase">Get In Touch</span>
                    </motion.div>
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-5">
                        Let&apos;s Work{" "}
                        <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-purple-500 bg-clip-text text-transparent">
                            Together
                        </span>
                    </h2>
                    <p className="text-lg text-white/50 max-w-2xl mx-auto leading-relaxed">
                        I&apos;m currently looking to join a dynamic tech team focused on building
                        scalable solutions and solving complex engineering challenges, or have
                        a project in mind? Let&apos;s connect.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16">
                    {/* Left: Contact Info */}
                    <motion.div
                        className="lg:col-span-2 space-y-6"
                        initial={{ opacity: 0, x: -60 }}
                        animate={isVisible ? { opacity: 1, x: 0 } : {}}
                        transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                        {contactCards.map((card, i) => (
                            <motion.div
                                key={card.title}
                                initial={{ opacity: 0, x: -40 }}
                                animate={isVisible ? { opacity: 1, x: 0 } : {}}
                                transition={{ delay: 0.3 + i * 0.15, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                                whileHover={{ x: 8, scale: 1.02, transition: { duration: 0.2 } }}
                                className="group p-6 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-purple-500/20 transition-all duration-500 hover:bg-white/[0.05] cursor-pointer"
                            >
                                <div className="flex items-start gap-4">
                                    <motion.div
                                        className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.iconBg} border ${card.iconBorder} flex items-center justify-center shrink-0`}
                                        whileHover={{ scale: 1.15, rotate: 5 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <svg className={`w-5 h-5 ${card.iconColor}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                            {card.icon}
                                        </svg>
                                    </motion.div>
                                    <div>
                                        <h4 className="text-sm font-medium text-white/40 uppercase tracking-wider mb-1">{card.title}</h4>
                                        {card.isLink ? (
                                            <a href={card.href} className="text-purple-400 hover:text-purple-300 transition-colors font-medium text-lg">
                                                {card.value}
                                            </a>
                                        ) : card.showPing ? (
                                            <div className="flex items-center gap-2">
                                                <span className="relative flex h-2.5 w-2.5">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                                                </span>
                                                <p className="text-white/80 font-medium text-lg">{card.value}</p>
                                            </div>
                                        ) : (
                                            <p className="text-white/80 font-medium text-lg">{card.value}</p>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* Right: Contact Form */}
                    <motion.div
                        className="lg:col-span-3"
                        initial={{ opacity: 0, x: 60 }}
                        animate={isVisible ? { opacity: 1, x: 0 } : {}}
                        transition={{ duration: 0.7, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                {/* Name Field */}
                                <motion.div
                                    className="relative"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={isVisible ? { opacity: 1, y: 0 } : {}}
                                    transition={{ delay: 0.5, duration: 0.4 }}
                                >
                                    <label
                                        className={`absolute left-4 transition-all duration-300 pointer-events-none ${focusedField === "name" || formData.name
                                            ? "top-2 text-[11px] text-purple-400 font-medium"
                                            : "top-4 text-sm text-white/30"
                                            }`}
                                    >
                                        Your Name
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        onFocus={() => setFocusedField("name")}
                                        onBlur={() => setFocusedField(null)}
                                        required
                                        className={`w-full pt-6 pb-3 px-4 rounded-xl bg-white/[0.03] border text-white text-sm outline-none transition-all duration-300 ${focusedField === "name"
                                            ? "border-purple-500/50 bg-white/[0.06] shadow-[0_0_20px_rgba(139,92,246,0.1)]"
                                            : "border-white/[0.08] hover:border-white/15"
                                            }`}
                                    />
                                </motion.div>

                                {/* Email Field */}
                                <motion.div
                                    className="relative"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={isVisible ? { opacity: 1, y: 0 } : {}}
                                    transition={{ delay: 0.55, duration: 0.4 }}
                                >
                                    <label
                                        className={`absolute left-4 transition-all duration-300 pointer-events-none ${focusedField === "email" || formData.email
                                            ? "top-2 text-[11px] text-purple-400 font-medium"
                                            : "top-4 text-sm text-white/30"
                                            }`}
                                    >
                                        Your Email
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        onFocus={() => setFocusedField("email")}
                                        onBlur={() => setFocusedField(null)}
                                        required
                                        className={`w-full pt-6 pb-3 px-4 rounded-xl bg-white/[0.03] border text-white text-sm outline-none transition-all duration-300 ${focusedField === "email"
                                            ? "border-purple-500/50 bg-white/[0.06] shadow-[0_0_20px_rgba(139,92,246,0.1)]"
                                            : "border-white/[0.08] hover:border-white/15"
                                            }`}
                                    />
                                </motion.div>
                            </div>

                            {/* Subject Field */}
                            <motion.div
                                className="relative"
                                initial={{ opacity: 0, y: 20 }}
                                animate={isVisible ? { opacity: 1, y: 0 } : {}}
                                transition={{ delay: 0.6, duration: 0.4 }}
                            >
                                <label
                                    className={`absolute left-4 transition-all duration-300 pointer-events-none ${focusedField === "subject" || formData.subject
                                        ? "top-2 text-[11px] text-purple-400 font-medium"
                                        : "top-4 text-sm text-white/30"
                                        }`}
                                >
                                    Subject
                                </label>
                                <input
                                    type="text"
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    onFocus={() => setFocusedField("subject")}
                                    onBlur={() => setFocusedField(null)}
                                    required
                                    className={`w-full pt-6 pb-3 px-4 rounded-xl bg-white/[0.03] border text-white text-sm outline-none transition-all duration-300 ${focusedField === "subject"
                                        ? "border-purple-500/50 bg-white/[0.06] shadow-[0_0_20px_rgba(139,92,246,0.1)]"
                                        : "border-white/[0.08] hover:border-white/15"
                                        }`}
                                />
                            </motion.div>

                            {/* Message Field */}
                            <motion.div
                                className="relative"
                                initial={{ opacity: 0, y: 20 }}
                                animate={isVisible ? { opacity: 1, y: 0 } : {}}
                                transition={{ delay: 0.65, duration: 0.4 }}
                            >
                                <label
                                    className={`absolute left-4 transition-all duration-300 pointer-events-none ${focusedField === "message" || formData.message
                                        ? "top-2 text-[11px] text-purple-400 font-medium"
                                        : "top-4 text-sm text-white/30"
                                        }`}
                                >
                                    Your Message
                                </label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    onFocus={() => setFocusedField("message")}
                                    onBlur={() => setFocusedField(null)}
                                    required
                                    rows={5}
                                    className={`w-full pt-6 pb-3 px-4 rounded-xl bg-white/[0.03] border text-white text-sm outline-none transition-all duration-300 resize-none ${focusedField === "message"
                                        ? "border-purple-500/50 bg-white/[0.06] shadow-[0_0_20px_rgba(139,92,246,0.1)]"
                                        : "border-white/[0.08] hover:border-white/15"
                                        }`}
                                />
                            </motion.div>

                            {/* Submit Button */}
                            <motion.button
                                type="submit"
                                disabled={submitted}
                                initial={{ opacity: 0, y: 20 }}
                                animate={isVisible ? { opacity: 1, y: 0 } : {}}
                                transition={{ delay: 0.7, duration: 0.4 }}
                                whileHover={{ scale: submitted ? 1 : 1.02, boxShadow: submitted ? "none" : "0 15px 35px rgba(139,92,246,0.3)" }}
                                whileTap={{ scale: submitted ? 1 : 0.98 }}
                                className={`w-full py-4 rounded-xl font-bold text-base transition-all duration-500 relative overflow-hidden group ${submitted
                                    ? "bg-green-500/20 border border-green-500/30 text-green-400"
                                    : "bg-gradient-to-r from-purple-600 to-violet-500 text-white shadow-lg shadow-purple-500/25"
                                    }`}
                            >
                                {/* Shine Effect */}
                                {!submitted && (
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                                )}
                                <span className="relative z-10 flex items-center justify-center gap-2">
                                    {submitted ? (
                                        <>
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                            </svg>
                                            Message Sent!
                                        </>
                                    ) : (
                                        <>
                                            Send Message
                                            <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                                            </svg>
                                        </>
                                    )}
                                </span>
                            </motion.button>
                        </form>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
