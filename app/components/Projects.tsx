"use client";

import Image from "next/image";
import { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";

interface Project {
  id: number;
  title: string;
  description: string;
  image: string;
  link?: string;
}

const ITEMS_PER_PAGE = 5;

// Fuzzy / related search — matches partial words, typos, related terms
function fuzzyMatch(text: string, query: string): number {
  const t = text.toLowerCase();
  const q = query.toLowerCase().trim();
  if (!q) return 1;

  // Exact substring match (highest score)
  if (t.includes(q)) return 1;

  // Split query into words and check each
  const queryWords = q.split(/\s+/);
  let matchedWords = 0;

  for (const word of queryWords) {
    if (t.includes(word)) {
      matchedWords++;
      continue;
    }
    // Character-by-character fuzzy match
    let qi = 0;
    for (let i = 0; i < t.length && qi < word.length; i++) {
      if (t[i] === word[qi]) qi++;
    }
    if (qi >= word.length * 0.7) matchedWords += 0.5;
  }

  return matchedWords / queryWords.length;
}

function getProjectScore(project: Project, query: string): number {
  const titleScore = fuzzyMatch(project.title, query) * 2; // title weighs more
  const descScore = fuzzyMatch(project.description, query);
  return Math.max(titleScore, descScore);
}

// Animation Variants
const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.15 },
  },
};

const projectVariants: Variants = {
  hidden: { opacity: 0, y: 80, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
  exit: {
    opacity: 0,
    y: -40,
    scale: 0.95,
    transition: { duration: 0.3 },
  },
};

const searchVariants: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0, 0, 0.2, 1] as [number, number, number, number] } },
};

export default function Projects(): React.JSX.Element {
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  // Fetch all projects from API
  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setAllProjects(data);
      })
      .catch(() => { });
  }, []);

  // Intersection observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.05 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  // Filter & sort projects based on search
  const filteredProjects = useMemo(() => {
    if (!searchQuery.trim()) return allProjects;

    return allProjects
      .map((p) => ({ project: p, score: getProjectScore(p, searchQuery) }))
      .filter((item) => item.score > 0.3)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.project);
  }, [allProjects, searchQuery]);

  // Projects to display (paginated)
  const displayedProjects = searchQuery
    ? filteredProjects
    : filteredProjects.slice(0, visibleCount);

  const hasMore = !searchQuery && visibleCount < filteredProjects.length;
  const remainingCount = filteredProjects.length - visibleCount;

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + ITEMS_PER_PAGE);
  };

  return (
    <section ref={sectionRef} id="lab" className="py-24 px-6 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute top-1/3 -left-40 w-96 h-96 bg-purple-600/8 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-1/3 -right-40 w-96 h-96 bg-violet-600/8 rounded-full blur-[150px] pointer-events-none"></div>

      <div className="container mx-auto max-w-7xl relative z-10">
        {/* Section Header with Search */}
        <motion.div
          variants={searchVariants}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-5 py-2 mb-6">
            <svg className="w-4 h-4 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
            <span className="text-purple-300 text-sm font-medium tracking-wider uppercase">My Projects</span>
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-5">
            Featured{" "}
            <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-purple-500 bg-clip-text text-transparent">
              Projects
            </span>
          </h2>
          <p className="text-lg text-white/50 max-w-2xl mx-auto mb-10">
            Explore my latest work. Each project represents a unique challenge solved with modern technologies.
          </p>

          {/* Global Search Bar */}
          <div className="max-w-xl mx-auto relative">
            <motion.div
              animate={{
                boxShadow: isSearchFocused
                  ? "0 0 40px rgba(139, 92, 246, 0.15), 0 0 0 1px rgba(139, 92, 246, 0.3)"
                  : "0 0 0 1px rgba(255,255,255,0.06)",
              }}
              transition={{ duration: 0.3 }}
              className="relative rounded-2xl overflow-hidden"
            >
              <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <motion.svg
                  animate={{ scale: isSearchFocused ? 1.1 : 1, color: isSearchFocused ? "#a78bfa" : "rgba(255,255,255,0.3)" }}
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </motion.svg>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(ITEMS_PER_PAGE);
                }}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                placeholder="Search projects by name, technology, or keyword..."
                className="w-full py-4 pl-12 pr-12 bg-white/[0.04] text-white text-sm outline-none placeholder:text-white/25 rounded-2xl transition-all duration-300"
              />
              {searchQuery && (
                <button
                  onClick={() => { setSearchQuery(""); setVisibleCount(ITEMS_PER_PAGE); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </motion.div>

            {/* Search Results Count */}
            <AnimatePresence>
              {searchQuery && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-white/30 text-sm mt-3"
                >
                  {filteredProjects.length === 0 ? (
                    <span>No projects found for &quot;<span className="text-purple-400">{searchQuery}</span>&quot;</span>
                  ) : (
                    <span>Found <span className="text-purple-400 font-semibold">{filteredProjects.length}</span> project{filteredProjects.length !== 1 ? "s" : ""} matching &quot;<span className="text-purple-400">{searchQuery}</span>&quot;</span>
                  )}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Projects Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
        >
          <AnimatePresence mode="wait">
            {displayedProjects.length === 0 && searchQuery ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="text-center py-20"
              >
                <div className="w-24 h-24 bg-white/[0.03] rounded-full flex items-center justify-center mx-auto mb-6 border border-white/[0.06]">
                  <svg className="w-10 h-10 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-white/40 mb-2">No projects found</h3>
                <p className="text-white/25 text-sm">Try searching with different keywords</p>
              </motion.div>
            ) : (
              <motion.div key="list">
                {displayedProjects.map((project, index) => {
                  const isEven = index % 2 === 1;
                  return (
                    <motion.div
                      key={project.id}
                      variants={projectVariants}
                      layout
                      className="mb-20 last:mb-0"
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                    >
                      <div
                        className={`relative grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center ${isEven ? "lg:grid-flow-dense" : ""}`}
                      >
                        {/* Text Content */}
                        <motion.div
                          className={`${isEven ? "lg:col-start-2" : ""}`}
                          initial={{ opacity: 0, x: isEven ? 50 : -50 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <motion.p
                            className="text-purple-400 text-lg lg:text-xl mb-2 font-medium"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: 0.1 }}
                          >
                            Featured Project
                          </motion.p>
                          <motion.h3
                            className="text-3xl lg:text-4xl font-bold text-white mb-6"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: 0.2 }}
                          >
                            {project.title}
                          </motion.h3>

                          {/* Description Card */}
                          <motion.div
                            className="relative z-10 mb-6"
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                          >
                            <div
                              className={`bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-md rounded-2xl p-6 lg:p-8 border border-white/10 shadow-lg hover:border-purple-500/20 transition-colors duration-500 ${isEven ? "lg:ml-[-20%]" : "lg:w-[calc(100%+20%)]"}`}
                            >
                              <p className="text-white/90 text-base lg:text-lg leading-relaxed">
                                {searchQuery ? highlightText(project.description, searchQuery) : project.description}
                              </p>
                            </div>
                          </motion.div>

                          {/* Website link */}
                          {project.link && project.link !== "#" && (
                            <motion.div
                              className="flex gap-4"
                              initial={{ opacity: 0 }}
                              whileInView={{ opacity: 1 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.4, delay: 0.5 }}
                            >
                              <a
                                href={project.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group flex items-center gap-2 text-white/60 hover:text-purple-400 transition-all duration-300"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="w-5 h-5"
                                >
                                  <circle cx="12" cy="12" r="10" />
                                  <line x1="2" y1="12" x2="22" y2="12" />
                                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                                </svg>
                                <span className="text-sm font-medium group-hover:underline underline-offset-4">Visit Project</span>
                                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                </svg>
                              </a>
                            </motion.div>
                          )}
                        </motion.div>

                        {/* Image Content */}
                        <motion.div
                          className={`${isEven ? "lg:col-start-1 lg:row-start-1" : ""}`}
                          initial={{ opacity: 0, x: isEven ? -50 : 50, scale: 0.9 }}
                          whileInView={{ opacity: 1, x: 0, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <motion.div
                            className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-slate-950 p-2 lg:p-3 shadow-2xl group cursor-pointer"
                            whileHover={{ scale: 1.02, y: -5 }}
                            transition={{ duration: 0.3 }}
                          >
                            <div className="relative w-full h-full rounded-lg overflow-hidden">
                              <Image
                                src={project.image}
                                alt={project.title}
                                fill
                                sizes="(max-width: 1024px) 100vw, 50vw"
                                className="object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                              {/* Hover overlay */}
                              <div className="absolute inset-0 bg-gradient-to-t from-purple-900/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            </div>
                          </motion.div>
                        </motion.div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Load More Button */}
        <AnimatePresence>
          {hasMore && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="text-center mt-16"
            >
              <motion.button
                onClick={handleLoadMore}
                whileHover={{ scale: 1.05, boxShadow: "0 15px 40px rgba(139, 92, 246, 0.3)" }}
                whileTap={{ scale: 0.97 }}
                className="group relative px-10 py-4 bg-gradient-to-r from-purple-600/20 to-violet-600/20 border border-purple-500/30 text-white rounded-2xl font-bold text-sm transition-all duration-300 hover:border-purple-500/50 overflow-hidden"
              >
                {/* Shine effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                <span className="relative z-10 flex items-center gap-3">
                  <span>Load More Projects</span>
                  <span className="bg-purple-500/30 text-purple-300 text-xs px-2.5 py-1 rounded-full font-bold">
                    +{remainingCount > ITEMS_PER_PAGE ? ITEMS_PER_PAGE : remainingCount}
                  </span>
                  <svg className="w-4 h-4 group-hover:translate-y-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3" />
                  </svg>
                </span>
              </motion.button>
              <p className="text-white/20 text-xs mt-3">
                Showing {displayedProjects.length} of {filteredProjects.length} projects
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

// Highlight matching text in search results
function highlightText(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? (
      <span key={i} className="bg-purple-500/30 text-purple-200 px-0.5 rounded">
        {part}
      </span>
    ) : (
      part
    )
  );
}
