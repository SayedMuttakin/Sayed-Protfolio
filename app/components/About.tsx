"use client";

import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface AboutData {
  main_text: string;
  sub_text: string;
}

export default function About(): React.JSX.Element {
  const [about, setAbout] = useState<AboutData>({
    main_text: "I'm currently looking to join a dynamic tech team",
    sub_text: "focused on building scalable solutions and solving complex engineering challenges",
  });
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    fetch("/api/about")
      .then((r) => r.json())
      .then((data) => { if (data && data.main_text) setAbout(data); })
      .catch(() => { });
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.2 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="about" className="py-24 px-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/5 rounded-full blur-[150px] pointer-events-none"></div>

      <div className="container mx-auto max-w-6xl relative z-10">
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
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
            <span className="text-purple-300 text-sm font-medium tracking-wider uppercase">About Me</span>
          </motion.div>

          <motion.p
            className="text-2xl max-w-6xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            {about.main_text.split("dynamic tech team").length > 1 ? (
              <>
                {about.main_text.split("dynamic tech team")[0]}<span className="text-purple-400">dynamic tech team</span>{about.main_text.split("dynamic tech team")[1]}
              </>
            ) : (
              <span className="text-purple-400">{about.main_text}</span>
            )}
            <br />
            <motion.span
              className="text-sm text-white/70"
              initial={{ opacity: 0 }}
              animate={isVisible ? { opacity: 1 } : {}}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              {about.sub_text}
            </motion.span>
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.9 }}
          animate={isVisible ? { opacity: 1, y: 0, scale: 1 } : {}}
          transition={{ delay: 0.4, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ scale: 1.02, transition: { duration: 0.3 } }}
        >
          <Image
            src="/assets/illustration.png"
            alt="Skills"
            width={800}
            height={800}
            className="object-cover mx-auto"
            style={{ width: "auto", height: "auto" }}
          />
        </motion.div>
      </div>
    </section>
  );
}
