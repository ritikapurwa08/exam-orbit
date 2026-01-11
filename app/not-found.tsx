"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  Home,
  Rocket,
  Flag,
} from "lucide-react";


export default function NotFound() {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-background-light text-white selection:bg-primary/30 dark:bg-background-dark font-display">
      {/* Background Decoration Layers */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="star-field absolute inset-0 opacity-10"></div>
        <div className="star-field-alt absolute inset-0 opacity-5"></div>
        <div className="nebula-glow absolute -left-[10%] -top-[20%] h-[60%] w-[60%] rounded-full blur-3xl"></div>
        <div className="nebula-glow absolute -right-[10%] top-[40%] h-[50%] w-[50%] rounded-full blur-3xl opacity-50"></div>
      </div>

      <div className="relative z-10 flex h-screen min-h-screen w-full flex-col">
        {/* TopAppBar */}
        <div className="z-10 flex items-center justify-between bg-transparent p-4 pb-2">
          <Link
            href="/"
            className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
          >
            <ChevronLeft className="size-6" />
          </Link>
          <h2 className="flex-1 pr-12 text-center text-lg font-bold leading-tight tracking-[-0.015em] text-white">
            ExamOrbit
          </h2>
        </div>

        <div className="z-10 flex flex-1 flex-col items-center justify-center px-6 py-12">
          {/* EmptyState / Illustration Area */}
          <div className="flex w-full max-w-md flex-col items-center gap-10">
            {/* Floating Illustration */}
            <motion.div
              initial={{ y: 0 }}
              animate={{ y: [-10, 10, -10] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="group relative aspect-square w-full max-w-70"
            >
              {/* Glow effect */}
              <div className="absolute inset-0 scale-75 rounded-full bg-primary/20 blur-[60px] transition-transform duration-700 group-hover:scale-90"></div>

              {/* Main Image Representation */}
              <div className="relative flex h-full w-full items-center justify-center">
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-3xl border border-white/5 bg-linear-to-br from-primary/10 to-violet-accent/10 shadow-2xl backdrop-blur-sm">
                  <div className="flex flex-col items-center">
                    <Rocket className="size-24 text-white/90 drop-shadow-[0_0_15px_rgba(78,72,234,0.5)]" />
                    <div className="mt-4 flex gap-2">
                      <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-white/40"></div>
                      <div className="h-1.5 w-1.5 rounded-full bg-white/20"></div>
                      <div className="h-1.5 w-1.5 rounded-full bg-white/10"></div>
                    </div>
                  </div>
                </div>
                {/* Orbital rings decoration */}
                <div className="absolute h-[40%] w-[120%] rotate-[-15deg] rounded-[100%] border border-white/10"></div>
                <div className="absolute h-[35%] w-[110%] rotate-[10deg] rounded-[100%] border border-primary/20"></div>
              </div>
            </motion.div>

            {/* Text Content */}
            <div className="flex flex-col items-center gap-4">
              <div className="space-y-1 text-center">
                <h1 className="bg-gradient-to-b from-white to-white/60 bg-clip-text text-5xl font-bold tracking-tight text-transparent font-[family-name:var(--font-space-grotesk)]">
                  404
                </h1>
                <p className="text-2xl font-bold leading-tight tracking-tight text-white font-[family-name:var(--font-space-grotesk)]">
                  Lost in Orbit
                </p>
              </div>
              <p className="max-w-[320px] text-center text-base font-normal leading-relaxed text-slate-400">
                Houston, we have a problem. The page you are looking for has
                drifted into deep space.
              </p>
            </div>

            {/* SingleButton */}
            <div className="flex w-full justify-center pt-4">
              <Link
                href="/"
                className="group relative flex h-14 w-full max-w-60 cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-xl bg-primary px-6 text-base font-bold text-white shadow-[0_0_20px_rgba(78,72,234,0.4)] transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Home className="size-5 transition-transform group-hover:-translate-x-1" />
                <span className="truncate">Return to Base</span>
                {/* Subtle shine effect */}
                <div className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full"></div>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom UI Area */}
        <div className="mt-auto flex flex-col z-10">
          {/* MetaText */}
          <div className="flex flex-col items-center pb-8">
            <p className="flex items-center gap-1 cursor-pointer text-sm font-medium leading-normal text-slate-500 transition-colors hover:text-primary">
              <Flag className="size-4.5" />
              <span className="underline decoration-slate-500/30 underline-offset-4">
                Report Issue
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
