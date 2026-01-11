"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { type Subject } from "@/types/quiz.types";
import { Icons } from "@/components/icons";
import { IMAGES } from "@/lib/images";
import { Button } from "@/components/ui/button";

// Data derived from quiz.types.ts
const SUBJECTS_DATA: Record<Subject, string[]> = {
  "Rajasthan Geography": [
    "भौतिक स्वरूप (Physical Features)",
    "जलवायु और वर्षा (Climate & Rainfall)",
    "नदियाँ और झीलें (Rivers & Lakes)",
    "प्राकृतिक वनस्पति (Natural Vegetation)",
    "कृषि एवं पशुपालन (Agriculture & Livestock)",
    "खनिज एवं उद्योग (Minerals & Industries)",
    "जनसंख्या एवं जनजातियाँ (Population & Tribes)",
  ],
  "Rajasthan History": [
    "प्राचीन सभ्यताएं - कालीबंगा, आहड़ (Ancient Civilizations)",
    "प्रमुख राजवंश - चौहान, मेवाड़, मुगल संबंध (Major Dynasties)",
    "राजस्थान में 1857 की क्रांति (1857 Revolution)",
    "किसान एवं जनजाति आंदोलन (Peasant & Tribal Movements)",
    "प्रजामंडल आंदोलन (Prajamandal Movements)",
    "राजस्थान का एकीकरण (Integration of Rajasthan)",
  ],
  "Rajasthan Art & Culture": [
    "किले और महल (Forts & Palaces)",
    "मंदिर और वास्तुकला (Temples & Architecture)",
    "चित्रकला और हस्तशिल्प (Paintings & Handicrafts)",
    "मेले और त्योहार (Fairs & Festivals)",
    "लोक संगीत और नृत्य (Folk Music & Dance)",
    "संत और लोक देवता (Saints & Lok Devtas)",
    "वेशभूषा और आभूषण (Dresses & Ornaments)",
  ],
  "Rajasthan Polity & Politics": [
    "राज्यपाल और मुख्यमंत्री (Governor & Chief Minister)",
    "राज्य विधानसभा (State Legislative Assembly)",
    "उच्च न्यायालय (High Court)",
    "पंचायती राज व्यवस्था (Panchayati Raj System)",
    "RPSC और राज्य आयोग (RPSC & State Commissions)",
  ],
};

// Mapped styling for categories
const CATEGORY_STYLES: Record<
  Subject,
  { icon: keyof typeof Icons; color: string; gradient: string }
> = {
  "Rajasthan History": {
    icon: "Landmark",
    color: "text-orange-500",
    gradient: "from-orange-500/20 to-orange-500/5",
  },
  "Rajasthan Art & Culture": {
    icon: "Palette",
    color: "text-rose-500",
    gradient: "from-rose-500/20 to-rose-500/5",
  },
  "Rajasthan Geography": {
    icon: "Globe",
    color: "text-emerald-500",
    gradient: "from-emerald-500/20 to-emerald-500/5",
  },
  "Rajasthan Polity & Politics": {
    icon: "Scale", // Or Scale if available
    color: "text-blue-500",
    gradient: "from-blue-500/20 to-blue-500/5",
  },
};

export default function QuizSelectionPage() {
  const router = useRouter();
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  const handleBack = () => {
    setSelectedSubject(null);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background-light dark:bg-background-dark pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md p-4 flex items-center gap-4 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => (selectedSubject ? handleBack() : router.back())}
          className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Icons.ArrowLeft className="w-6 h-6 text-slate-900 dark:text-white" />
        </button>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white flex-1">
          {selectedSubject ? selectedSubject : "Study & Practice"}
        </h1>
      </header>

      <main className="flex-1 p-4 max-w-xl mx-auto w-full">
        {!selectedSubject ? (
          <div className="space-y-6">
            {/* Search Bar */}
            <div className="relative">
              <Icons.Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search subjects or topics..."
                className="w-full h-12 pl-12 pr-4 rounded-xl bg-slate-100 dark:bg-surface-dark border-none outline-none focus:ring-2 focus:ring-primary/50 text-slate-900 dark:text-white placeholder:text-slate-500"
              />
            </div>

            {/* Categories Grid */}
            <div className="grid grid-cols-1 gap-4">
              {(Object.keys(SUBJECTS_DATA) as Subject[]).map((subject) => {
                const style = CATEGORY_STYLES[subject] || {
                  icon: "BookOpen",
                  color: "text-primary",
                  gradient: "from-primary/20",
                };
                const Icon = Icons[style.icon];

                return (
                  <div
                    key={subject}
                    onClick={() => setSelectedSubject(subject)}
                    className={`relative p-4 rounded-2xl bg-gradient-to-br ${style.gradient} border border-slate-200 dark:border-slate-800 cursor-pointer overflow-hidden group active:scale-[0.98] transition-all`}
                  >
                    <div className="flex items-center gap-4 z-10 relative">
                      <div
                        className={`size-14 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center shadow-sm ${style.color}`}
                      >
                        <Icon className="w-8 h-8" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
                          {subject}
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                          {SUBJECTS_DATA[subject].length} Topics • 100+ Qs
                        </p>
                      </div>
                      <div className="size-8 rounded-full bg-white/50 dark:bg-black/20 flex items-center justify-center">
                        <Icons.ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className={`p-6 rounded-2xl bg-linear-to-br from-primary/10 to-transparent border border-primary/20 mb-6`}
            >
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Select a Topic
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Choose a specific area to test your knowledge.
              </p>
            </div>

            <div className="space-y-3">
              {SUBJECTS_DATA[selectedSubject].map((topic, index) => (
                <div
                  key={index}
                  onClick={() => {
                    // Navigate to quiz start logic (which will be active quiz page)
                    router.push(
                      `/quiz/${encodeURIComponent(
                        selectedSubject
                      )}/${encodeURIComponent(topic)}`
                    );
                  }}
                  className="flex items-center justify-between p-4 rounded-xl dark:bg-surface-dark border border-slate-200 dark:border-slate-800 cursor-pointer active:scale-[0.99] hover:border-primary/50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="size-2 rounded-full bg-primary/80" />
                    <span className="font-medium text-slate-900 dark:text-white">
                      {topic}
                    </span>
                  </div>
                  <Icons.Play className="w-5 h-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
