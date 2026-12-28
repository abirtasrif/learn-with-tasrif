"use client";

import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import { ArrowUpRight, Layers } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import designs from "../data/designs.json";
import { BorderBeam } from "./ui/BorderBeam";
import { ScrollReveal, TRANSITIONS } from "./ui/ScrollReveal";
import { PerspectiveGroup, ScrollProgressRail } from "./ui/ScrollReveal3D";
import { SpotlightCard } from "./ui/SpotlightCard";
import { TextRevealMask } from "./ui/TextRevealMask";

const tabs = [
  { key: "All", label: "All" },
  { key: "CLO 3D", label: "CLO 3D" },
  { key: "Tech Packs", label: "Tech Packs" },
  { key: "Garment Design", label: "Garment Design" },
  { key: "Technical Drawing", label: "Technical Drawing" },
  { key: "Technical", label: "Technical" },
];

// Spring for tab pill
const TAB_SPRING = { type: "spring", stiffness: 380, damping: 26, mass: 0.5 };

const CARD_IMAGE_VARIANTS = {
  rest: { scale: 1, transition: { duration: 0.6, ease: "easeOut" } },
  hover: { scale: 1, transition: { duration: 0.8, ease: "easeOut" } },
};

export default function DesignShowcase() {
  const [active, setActive] = useState("All");
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);
  const ref = useRef(null);
  const sectionRef = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduceMotion = useReducedMotion();
  const depthTransition = reduceMotion ? { duration: 0 } : TRANSITIONS.depth;

  useEffect(() => {
    if (!selectedProject) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus();
    };
  }, [selectedProject]);

  const openProject = (project) => {
    previousFocusRef.current = document.activeElement;
    setSelectedProject(project);
  };

  const filtered = useMemo(() => {
    const list =
      active === "All"
        ? designs
        : designs.filter((d) => d.categoryGroup === active);
    return list.sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [active]);

  return (
    <section
      id="designs"
      ref={sectionRef}
      className="relative overflow-x-clip py-24 sm:py-32"
    >
      <ScrollProgressRail
        targetRef={sectionRef}
        side="left"
        tone="violet"
        className="hidden md:block"
      />

      {/* Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute left-1/2 top-0 h-64 w-full max-w-3xl -translate-x-1/2 bg-linear-to-b from-indigo-50/50 to-transparent blur-3xl animate-float-a" />
      </div>

      <div ref={ref} className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          {/* Section title — slides from left */}
          <ScrollReveal
            variant="slideLeft"
            viewOptions={{ margin: "-80px" }}
            className="max-w-2xl"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] gradient-text">
              Design Showcase
            </p>
            <div className="mt-4">
              <TextRevealMask
                as="h2"
                splitBy="tilt"
                className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
                viewportMargin="0px 0px -15% 0px"
              >
                Selected work across fashion tech and technical design.
              </TextRevealMask>
            </div>
            <ScrollReveal
              variant="blurIn"
              delay={0.2}
              viewOptions={{ margin: "-80px" }}
            >
              <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                A mix of virtual garment simulations, production-ready tech
                packs, and technical drawings from real product development
                workflows.
              </p>
            </ScrollReveal>
          </ScrollReveal>

          {/* Filter tabs — slides from right */}
          <ScrollReveal
            variant="slideRight"
            delay={0.08}
            viewOptions={{ margin: "-80px" }}
          >
            <div
              className="flex flex-wrap items-center gap-2 sm:justify-start lg:justify-end"
              role="tablist"
              aria-label="Filter design work by category"
            >
              <LayoutGroup id="design-tabs">
                {tabs.map((tab) => {
                  const selected = tab.key === active;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActive(tab.key)}
                      className={`relative rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                        selected
                          ? "text-slate-900"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="design-tab-pill"
                          className="absolute inset-0 rounded-xl bg-linear-to-r from-indigo-600 via-violet-500 to-sky-500 shadow-[0_4px_16px_-4px_rgba(99,102,241,0.6)]"
                          transition={TAB_SPRING}
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={`relative z-10 ${
                          selected ? "text-white" : ""
                        }`}
                      >
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </LayoutGroup>
            </div>
          </ScrollReveal>
        </div>

        {/* Cards grid — scroll-linked 3D stage. Each tile is scrubbed against
            its own scroll position: it rises tipped forward, snaps flat at
            mid-viewport, then tips away on the way out. */}
        <PerspectiveGroup className="mt-14" perspective={1700} lean={1}>
          <motion.div layout className="h-full">
            <AnimatePresence mode="popLayout">
              <motion.ul
                key={active}
                layout
                initial="initial"
                animate={inView ? "animate" : "initial"}
                variants={{
                  initial: {},
                  animate: {
                    transition: {
                      staggerChildren: reduceMotion ? 0 : 0.07,
                    },
                  },
                }}
                className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12"
                style={{ perspective: 1200 }}
              >
                {filtered.map((design, i) => {
                  const spanCol =
                    design.size === "lg"
                      ? "lg:col-span-8"
                      : design.size === "md"
                        ? "lg:col-span-6"
                        : "lg:col-span-4";
                  const spanRow =
                    design.size === "lg" ? "lg:row-span-2" : "lg:row-span-1";
                  const isFeatured = i === 0 && design.featured;
                  return (
                    <motion.li
                      key={design.id}
                      layout
                      variants={{
                        initial: {
                          opacity: 0,
                          y: 34,
                          z: -190,
                          scale: 0.93,
                          rotateX: 13,
                        },
                        animate: {
                          opacity: 1,
                          y: 0,
                          z: 0,
                          scale: 1,
                          rotateX: 0,
                        },
                        exit: {
                          opacity: 0,
                          scale: 0.97,
                          transition: { duration: 0.18 },
                        },
                      }}
                      transition={depthTransition}
                      style={{ transformStyle: "preserve-3d" }}
                      className={`${spanCol} ${spanRow}`}
                    >
                      <SpotlightCard
                        glowColor="rgba(99, 102, 241, 0.14)"
                        cursorLabel="VIEW"
                        className={`group relative h-full overflow-hidden rounded-3xl border border-white/80 bg-white/85 shadow-lg shadow-indigo-500/10 transition-shadow hover:shadow-2xl glow-ring ${
                          isFeatured ? "ring-1 ring-indigo-200" : ""
                        }`}
                        onMouseEnter={() => setHoveredId(design.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onFocus={() => setHoveredId(design.id)}
                        onBlur={() => setHoveredId(null)}
                      >
                        {isFeatured && (
                          <BorderBeam
                            size={240}
                            duration={14}
                            colorFrom="#6366f1"
                            colorTo="#a855f7"
                            borderWidth={1.5}
                          />
                        )}
                        {/* Image — populate from JSON with smooth hover zoom */}
                        <motion.div
                          className="relative aspect-4/3 w-full cursor-zoom-in overflow-hidden bg-linear-to-br from-indigo-50 via-white to-sky-50 sm:aspect-16/10 lg:aspect-auto lg:h-full lg:min-h-65"
                          role="button"
                          tabIndex={0}
                          aria-haspopup="dialog"
                          aria-label={`View full image for ${design.title}`}
                          onClick={() => openProject(design)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              openProject(design);
                            }
                          }}
                          onContextMenu={(event) => event.preventDefault()}
                          initial={{ scale: 1.04 }}
                          animate={inView ? { scale: 1 } : { scale: 1.04 }}
                          transition={{
                            ...TRANSITIONS.slow,
                            delay: 0.1 + i * 0.05,
                          }}
                          onMouseEnter={() => setHoveredId(design.id)}
                          onMouseLeave={() => setHoveredId(null)}
                        >
                          {design.image ? (
                            <motion.img
                              src={design.image}
                              alt={design.title}
                              className="absolute inset-0 h-full w-full cursor-zoom-in object-contain object-center"
                              variants={CARD_IMAGE_VARIANTS}
                              initial="rest"
                              animate={
                                reduceMotion
                                  ? "rest"
                                  : hoveredId === design.id
                                    ? "hover"
                                    : "rest"
                              }
                              loading="lazy"
                              draggable="false"
                            />
                          ) : (
                            <div
                              role="img"
                              aria-label={design.title}
                              className="absolute inset-0 bg-linear-to-br from-indigo-200/70 via-slate-100 to-sky-200/60 shadow-[inset_0_0_40px_rgba(255,255,255,0.6)]"
                            />
                          )}
                          {!design.image && (
                            <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.14),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(148,163,184,0.25),transparent_55%)]">
                              <div className="flex flex-col items-center gap-2 text-slate-400">
                                <Layers className="h-10 w-10" />
                                <span className="text-xs font-medium uppercase tracking-[0.24em]">
                                  {design.category}
                                </span>
                              </div>
                            </div>
                          )}

                          {/* Hover overlay */}
                          <motion.div
                            aria-hidden="true"
                            className="absolute inset-0 bg-linear-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
                            animate={
                              reduceMotion
                                ? { opacity: 0 }
                                : hoveredId === design.id
                                  ? { opacity: 1 }
                                  : { opacity: 0 }
                            }
                            initial={{ opacity: 0 }}
                          />

                          {/* Title & description overlay on image for desktop */}
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-6">
                            <motion.div
                              initial={{ y: 12, opacity: 0 }}
                              animate={
                                reduceMotion
                                  ? { y: 0, opacity: 1 }
                                  : hoveredId === design.id
                                    ? { y: 0, opacity: 1 }
                                    : { y: 8, opacity: 0 }
                              }
                              transition={{ duration: 0.45, ease: "easeOut" }}
                              className="hidden lg:block"
                            >
                              <h3 className="text-xl font-semibold tracking-tight text-white drop-shadow-[0_10px_40px_rgba(15,23,42,0.5)] sm:text-2xl">
                                {design.title}
                              </h3>
                              <p className="mt-2 max-w-lg rounded-xl border border-white/15 bg-slate-950/50 px-4 py-3 text-sm font-medium leading-relaxed text-white shadow-[0_12px_35px_-12px_rgba(15,23,42,0.85)] backdrop-blur-md [text-shadow:0_1px_2px_rgba(15,23,42,0.9)]">
                                {design.description}
                              </p>
                            </motion.div>
                          </div>

                          {/* Badges */}
                          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-700 backdrop-blur ring-1 ring-slate-200">
                              {design.category}
                            </span>
                            {design.featured && (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur">
                                Featured
                              </span>
                            )}
                          </div>
                        </motion.div>

                        <div className="p-6">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h3 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl lg:hidden">
                                {design.title}
                              </h3>
                              <p className="mt-2 text-sm leading-relaxed text-slate-600 lg:hidden">
                                {design.description}
                              </p>
                            </div>
                            <button
                              type="button"
                              aria-label={`View full image for ${design.title}`}
                              onClick={(event) => {
                                event.stopPropagation();
                                openProject(design);
                              }}
                              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/90 bg-white text-slate-600 shadow-sm transition-all hover:border-indigo-200 hover:bg-linear-to-br hover:from-indigo-50 hover:to-sky-50 hover:text-indigo-700"
                            >
                              <ArrowUpRight className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                            <div className="flex flex-wrap gap-1.5">
                              {design.tools.map((t) => (
                                <span
                                  key={t}
                                  className="rounded-full border border-white/70 bg-linear-to-r from-indigo-50/70 to-sky-50/70 px-2.5 py-1 text-[11px] font-medium text-indigo-600 backdrop-blur-sm"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </SpotlightCard>
                    </motion.li>
                  );
                })}
              </motion.ul>
            </AnimatePresence>
          </motion.div>
        </PerspectiveGroup>
      </div>
      {selectedProject &&
        typeof document !== "undefined" &&
        createPortal(
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setSelectedProject(null);
              }
            }}
            onContextMenu={(event) => event.preventDefault()}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.stopPropagation();
                setSelectedProject(null);
              } else if (event.key === "Tab") {
                event.preventDefault();
                closeButtonRef.current?.focus();
              }
            }}
          >
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-viewer-title"
              data-lenis-prevent
              className="relative flex max-h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-slate-900 shadow-2xl shadow-black/50"
              initial={{ opacity: 0, y: 18, scale: reduceMotion ? 1 : 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: reduceMotion ? 0 : 0.25,
                ease: "easeOut",
              }}
            >
              <header className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-7">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">
                    {selectedProject.category} · {selectedProject.year}
                  </p>
                  <h2
                    id="project-viewer-title"
                    className="mt-1 truncate text-base font-semibold text-white sm:text-lg"
                  >
                    {selectedProject.title}
                  </h2>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  aria-label="Close image viewer"
                  onClick={() => setSelectedProject(null)}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-white"
                >
                  <span aria-hidden="true" className="text-2xl leading-none">
                    ×
                  </span>
                </button>
              </header>

              <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-slate-950 p-2 sm:p-5">
                {selectedProject.image ? (
                  <div className="relative h-[calc(94dvh-10rem)] w-full max-w-full">
                    <Image
                      src={selectedProject.image}
                      alt={selectedProject.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 1152px"
                      unoptimized
                      draggable="false"
                      onContextMenu={(event) => event.preventDefault()}
                      className="select-none object-contain"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 place-items-center overflow-hidden"
                    >
                      {Array.from({ length: 9 }, (_, index) => (
                        <span
                          key={index}
                          className="-rotate-25 whitespace-nowrap text-sm font-bold tracking-[0.2em] text-white/55 [text-shadow:0_1px_4px_rgba(0,0,0,0.9)] sm:text-base"
                        >
                          abirtasrif
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="p-8 text-center text-slate-300">
                    No preview image is available for this project.
                  </p>
                )}
              </div>
            </motion.section>
          </motion.div>,
          document.body,
        )}
    </section>
  );
}
