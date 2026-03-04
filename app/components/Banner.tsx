"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface BannerData {
  name: string;
  titles: string[];
  subtitle: string;
  heading: string;
  tagline: string;
  company: string;
  bio: string;
}

export default function Banner(): React.JSX.Element {
  const [bannerData, setBannerData] = useState<BannerData>({
    name: "Muttakin Rahman",
    titles: ["Full Stack MERN Developer", "Backend Architect", "Frontend Specialist"],
    subtitle: "A Developer who",
    heading: "Builds Scalable Web Apps...",
    tagline: "Because performance and scalability define the future.",
    company: "Self-Employed",
    bio: "A self-taught Full Stack MERN Developer, functioning in the industry for 2+ years now. I make meaningful and delightful digital products that create an equilibrium between user needs and business goals.",
  });

  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(100);

  useEffect(() => {
    fetch("/api/banner")
      .then((r) => r.json())
      .then((data) => {
        if (data && data.name) {
          setBannerData({
            name: data.name || "Muttakin Rahman",
            titles: data.titles || ["Full Stack MERN Developer"],
            subtitle: data.subtitle || "A Developer who",
            heading: data.heading || "Builds Scalable Web Apps...",
            tagline: data.tagline || "Because performance and scalability define the future.",
            company: data.company || "Self-Employed",
            bio: data.bio || "",
          });
        }
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    const texts = bannerData.titles;
    const currentText = texts[currentTextIndex];

    if (!isDeleting) {
      if (displayedText.length < currentText.length) {
        const timeout = setTimeout(() => {
          setDisplayedText(currentText.slice(0, displayedText.length + 1));
        }, typingSpeed);
        return () => clearTimeout(timeout);
      } else {
        const timeout = setTimeout(() => {
          setIsDeleting(true);
          setTypingSpeed(50);
        }, 2000);
        return () => clearTimeout(timeout);
      }
    } else {
      if (displayedText.length > 0) {
        const timeout = setTimeout(() => {
          setDisplayedText(currentText.slice(0, displayedText.length - 1));
        }, typingSpeed);
        return () => clearTimeout(timeout);
      } else {
        setIsDeleting(false);
        setTypingSpeed(100);
        setCurrentTextIndex((prev) => (prev + 1) % texts.length);
      }
    }
  }, [displayedText, isDeleting, currentTextIndex, bannerData.titles, typingSpeed]);

  return (
    <section
      id="home"
      className="min-h-screen flex items-center justify-center pt-20 px-6 bg-[#110720]"
    >
      <div className="container mx-auto max-w-7xl lg:pl-56">
        <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-16">

          {/* Left side (Image) */}
          <motion.div
            className="flex justify-center relative w-full lg:w-auto order-1"
            initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="relative">
              {/* Mobile Hello Tag and Arrow */}
              <motion.div
                className="lg:hidden absolute -top-16 left-1/2 -translate-x-1/2 z-20 w-max"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
              >
                <div className="relative">
                  <Image
                    src="/assets/arrow.png"
                    alt="Arrow pointer"
                    width={50}
                    height={50}
                    className="absolute -left-10 -top-4 -rotate-45"
                    style={{ width: "auto", height: "auto" }}
                  />
                  <div className="bg-purple-600/20 backdrop-blur-md px-4 py-1 rounded-full border border-purple-500/30">
                    <p className="text-white text-xs sm:text-sm whitespace-nowrap">
                      Hello! I Am <span className="text-purple-400 font-semibold">{bannerData.name}</span>
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Character Image & Borders */}
              <div className="relative w-[240px] h-[240px] sm:w-[280px] sm:h-[280px] lg:w-[320px] lg:h-[320px]">
                <motion.div
                  className="relative w-full h-full rounded-full overflow-hidden border-2 border-purple-500/20 z-10 bg-[#1A0B2E]"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Image
                    src="/assets/me.png"
                    alt={bannerData.name}
                    fill
                    className="object-cover scale-110 object-top"
                    priority
                  />
                </motion.div>
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-purple-600/25 blur-[50px] rounded-full scale-110 z-0 animate-pulse"></div>
              </div>
            </div>
          </motion.div>

          {/* Right side (Text Content) */}
          <motion.div
            className="flex-1 space-y-4 text-center lg:text-left order-2 mt-12 lg:mt-0 flex flex-col justify-center"
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Desktop: Hello text and Arrow */}
            <motion.div
              className="hidden lg:inline-block relative self-start"
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <Image
                src="/assets/arrow.png"
                alt="Arrow"
                width={80}
                height={80}
                className="absolute "
                style={{ left: "-90px", top: "-40px", width: "auto", height: "auto" }}
              />
              <div className="relative bg-purple-600/10 backdrop-blur-sm px-4 py-1.5 rounded-full border border-purple-500/20 mb-6 inline-block">
                <p className="text-white text-base">
                  Hello! I Am <span className="text-purple-400 font-semibold">{bannerData.name}</span>
                </p>
              </div>
            </motion.div>

            <motion.div
              className="space-y-2"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <p className="text-xl text-purple-400/80 font-medium"> {bannerData.subtitle} </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl tracking-tight font-bold text-white leading-tight">
                Builds Scalable <br className="hidden sm:block" />
                Web {" "}
                <span className="relative inline-block">
                  <Image
                    src="/assets/circle.png"
                    alt="Decor"
                    width={150}
                    height={80}
                    className="absolute -bottom-1 -left-1 w-[110%] h-auto opacity-70"
                  />
                  <span className="bg-gradient-to-r from-violet-500 via-purple-400 to-violet-500 bg-clip-text text-transparent">
                    Apps
                  </span>
                </span>
                ...
              </h1>
              <p className="text-base lg:text-lg text-white/60 max-w-sm mx-auto lg:mx-0">
                {bannerData.tagline}
              </p>
            </motion.div>
          </motion.div>
        </div>

        {/* Dynamic Text Section */}
        <motion.div
          className="space-y-6 pt-16 sm:pt-20 text-center lg:text-left"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-3xl sm:text-5xl lg:text-6xl text-white font-bold min-h-[1.5em] leading-tight mb-4">
            I&apos;m a <span className="text-purple-400">{displayedText}</span>
            <span className="animate-pulse">|</span>
          </p>
          <motion.div
            className="text-base lg:text-lg text-white/90 tracking-wide flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.6 }}
          >
            <span>Currently, I&apos;m a Full Stack Developer at</span>
            <span className="flex items-center gap-2">
              <Image src="/assets/webhr.webp" alt="WebHR" width={18} height={18} className="w-4 h-4" />
              <span className="text-blue-400 font-bold">{bannerData.company},</span>
            </span>
          </motion.div>
          <motion.p
            className="text-base text-white/70 max-w-2xl mt-6 mx-auto lg:mx-0 leading-relaxed font-light"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.6 }}
          >
            {bannerData.bio}
          </motion.p>

          <motion.div
            className="flex flex-wrap gap-4 pt-8 justify-center lg:justify-start"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.5 }}
          >
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 15px 40px rgba(152,87,211,0.5)" }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-3.5 bg-[#9857D3] text-white rounded-full font-bold transition-all duration-300 shadow-[0_10px_30px_rgba(152,87,211,0.4)]"
            >
              Hire Me
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05, backgroundColor: "rgba(139,92,246,0.1)" }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-3.5 bg-transparent border-2 border-purple-500/30 text-white rounded-full font-bold transition-all duration-300"
            >
              Check Experience
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
