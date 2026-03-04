"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";

interface Project {
    id: number;
    title: string;
    description: string;
    image: string;
    link: string;
    sort_order: number;
}

export default function ProjectsAdmin() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<Project | null>(null);
    const [form, setForm] = useState({ title: "", description: "", link: "", sort_order: "0" });
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState("");
    const [loading, setLoading] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : "";

    const fetchProjects = async () => {
        try {
            const res = await fetch("/api/projects");
            const data = await res.json();
            setProjects(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => { fetchProjects(); }, []);

    const openAdd = () => {
        setEditing(null);
        setForm({ title: "", description: "", link: "", sort_order: "0" });
        setImageFile(null);
        setImagePreview("");
        setShowModal(true);
    };

    const openEdit = (p: Project) => {
        setEditing(p);
        setForm({ title: p.title, description: p.description, link: p.link, sort_order: String(p.sort_order) });
        setImageFile(null);
        setImagePreview(p.image);
        setShowModal(true);
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        formData.append("title", form.title);
        formData.append("description", form.description);
        formData.append("link", form.link);
        formData.append("sort_order", form.sort_order);
        if (imageFile) formData.append("image", imageFile);

        try {
            const url = editing ? `/api/admin/projects/${editing.id}` : "/api/admin/projects";
            const method = editing ? "PUT" : "POST";

            await fetch(url, {
                method,
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
            });

            setShowModal(false);
            fetchProjects();
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    const handleDelete = async (id: number) => {
        try {
            await fetch(`/api/admin/projects/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            setDeleteId(null);
            fetchProjects();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white">Projects</h1>
                    <p className="text-white/40 mt-1">Manage your featured projects</p>
                </div>
                <button
                    onClick={openAdd}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-violet-500 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    Add Project
                </button>
            </div>

            {/* Projects List */}
            <div className="grid gap-4">
                {projects.map((project) => (
                    <div
                        key={project.id}
                        className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5 hover:border-white/[0.1] transition-all"
                    >
                        <div className="w-24 h-18 rounded-xl overflow-hidden bg-white/[0.05] shrink-0">
                            {project.image && (
                                <Image
                                    src={project.image}
                                    alt={project.title}
                                    width={96}
                                    height={72}
                                    className="w-full h-full object-cover"
                                />
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="text-white font-semibold text-lg truncate">{project.title}</h3>
                            <p className="text-white/40 text-sm mt-1 line-clamp-2">{project.description}</p>
                            {project.link && project.link !== "#" && (
                                <a href={project.link} target="_blank" rel="noopener noreferrer" className="text-purple-400 text-xs mt-1 inline-block hover:underline">
                                    {project.link}
                                </a>
                            )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <span className="text-white/20 text-xs mr-2">#{project.sort_order}</span>
                            <button
                                onClick={() => openEdit(project)}
                                className="p-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white/60 hover:text-purple-400 hover:border-purple-500/20 transition-all"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                                </svg>
                            </button>
                            <button
                                onClick={() => setDeleteId(project.id)}
                                className="p-2 rounded-lg bg-white/[0.05] border border-white/[0.08] text-white/60 hover:text-red-400 hover:border-red-500/20 transition-all"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                                </svg>
                            </button>
                        </div>
                    </div>
                ))}
                {projects.length === 0 && (
                    <div className="text-center py-16 text-white/30 text-sm">No projects yet. Click &quot;Add Project&quot; to get started.</div>
                )}
            </div>

            {/* Delete Confirmation */}
            {deleteId !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-[#1A0B2E] border border-white/[0.08] rounded-2xl p-8 max-w-sm w-full text-center">
                        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Delete Project?</h3>
                        <p className="text-white/40 text-sm mb-6">This action cannot be undone.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteId(null)} className="flex-1 py-3 rounded-xl border border-white/[0.08] text-white/60 text-sm font-medium hover:bg-white/[0.04] transition-all">Cancel</button>
                            <button onClick={() => handleDelete(deleteId)} className="flex-1 py-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm font-bold hover:bg-red-500/30 transition-all">Delete</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-[#1A0B2E] border border-white/[0.08] rounded-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
                        <h3 className="text-2xl font-bold text-white mb-6">{editing ? "Edit Project" : "Add Project"}</h3>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Title</label>
                                <input
                                    type="text"
                                    value={form.title}
                                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    required
                                    className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all"
                                    placeholder="Project title"
                                />
                            </div>
                            <div>
                                <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Description</label>
                                <textarea
                                    value={form.description}
                                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                                    required
                                    rows={4}
                                    className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all resize-none"
                                    placeholder="Project description"
                                />
                            </div>
                            <div>
                                <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Link</label>
                                <input
                                    type="text"
                                    value={form.link}
                                    onChange={(e) => setForm({ ...form, link: e.target.value })}
                                    className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all"
                                    placeholder="https://example.com"
                                />
                            </div>
                            <div>
                                <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Sort Order</label>
                                <input
                                    type="number"
                                    value={form.sort_order}
                                    onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                                    className="w-full px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-xl text-white text-sm outline-none focus:border-purple-500/50 transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-white/50 text-xs font-medium uppercase tracking-wider mb-2">Image</label>
                                <input
                                    ref={fileRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="hidden"
                                />
                                <button
                                    type="button"
                                    onClick={() => fileRef.current?.click()}
                                    className="w-full px-4 py-3 bg-white/[0.04] border border-dashed border-white/[0.15] rounded-xl text-white/40 text-sm hover:border-purple-500/30 hover:text-purple-400 transition-all"
                                >
                                    {imageFile ? imageFile.name : "Click to upload image"}
                                </button>
                                {imagePreview && (
                                    <div className="mt-3 relative w-full h-40 rounded-xl overflow-hidden bg-white/[0.03]">
                                        <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                                    </div>
                                )}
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
