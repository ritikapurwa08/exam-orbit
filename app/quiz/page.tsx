"use client";

import { useState } from "react";
import { type Subject, type SubjectTopicMap } from "@/types/quiz.types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, ChevronRight } from "lucide-react";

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

export default function QuizSelectionPage() {
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  const handleSubjectSelect = (subject: Subject) => {
    setSelectedSubject(subject);
  };

  const handleBack = () => {
    setSelectedSubject(null);
  };

  return (
    <div className="container mx-auto max-w-4xl py-12 px-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
          {selectedSubject ? selectedSubject : "Quiz Categories"}
        </h1>
        {selectedSubject && (
          <Button variant="ghost" onClick={handleBack} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Subjects
          </Button>
        )}
      </div>

      {!selectedSubject ? (
        <div className="grid gap-6 md:grid-cols-2">
          {(Object.keys(SUBJECTS_DATA) as Subject[]).map((subject) => (
            <Card
              key={subject}
              className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50 group"
              onClick={() => handleSubjectSelect(subject)}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xl font-semibold">
                  {subject}
                </CardTitle>
                <BookOpen className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </CardHeader>
              <CardContent>
                <CardDescription>
                  {SUBJECTS_DATA[subject].length} Topics Available
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Select a Topic</CardTitle>
              <CardDescription>
                Choose a topic to start practicing
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2">
              {SUBJECTS_DATA[selectedSubject].map((topic, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full justify-between h-auto py-4 text-left font-normal hover:bg-muted/50"
                  onClick={() => {
                    window.location.href = `/quiz/${encodeURIComponent(
                      selectedSubject
                    )}/${encodeURIComponent(topic)}`;
                  }}
                >
                  <span className="truncate mr-4">{topic}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
