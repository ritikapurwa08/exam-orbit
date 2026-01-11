// Central Data Source for Subjects and Topics
export const SUBJECTS_DATA = {
  "Rajasthan Geography": [
    "भौतिक प्रदेश",
    "जलवायु",
    "वर्षा वितरण",
    "अपवाह तंत्र (नदियाँ)",
    "प्राकृतिक वनस्पति",
    "कृषि",
    "पशुपालन",
    "दुग्ध विकास",
    "जनसंख्या वितरण",
    "जनसंख्या वृद्धि",
    "साक्षरता",
    "लिंगानुपात",
    "जनजातियाँ",
    "उद्योग",
    "प्रमुख पर्यटन केंद्र",
  ],
  "Rajasthan History": [
    "कालीबंगा सभ्यता",
    "आहड़ सभ्यता",
    "गणेश्वर सभ्यता",
    "बैराठ सभ्यता",
    "गुर्जर प्रतिहार वंश",
    "अजमेर के चौहान",
    "दिल्ली सल्तनत से संबंध",
    "राजस्थान और मुगल",
    "1857 की क्रांति",
    "राजनीतिक चेतना",
    "प्रजामंडल आंदोलन",
    "किसान आंदोलन",
    "जनजातीय आंदोलन",
    "राजस्थान का एकीकरण",
  ],
  "Rajasthan Art & Culture": [
    "लोक देवता एवं देवियाँ",
    "राजस्थान के संत",
    "मंदिर स्थापत्य",
    "किले एवं महल",
    "राजस्थानी चित्रकला शैलियाँ",
    "मेले एवं त्यौहार",
    "रीति-रिवाज",
    "वेशभूषा",
    "आभूषण",
    "लोक संगीत",
    "लोक नृत्य",
    "भाषा",
    "साहित्य",
  ],
  "Rajasthan Polity & Politics": [
    "राज्यपाल – भूमिका एवं कार्य",
    "मुख्यमंत्री एवं मंत्रिमंडल",
    "राज्य सचिवालय",
    "मुख्य सचिव",
    "राजस्थान लोक सेवा आयोग",
    "राज्य मानवाधिकार आयोग",
    "पंचायती राज व्यवस्था",
    "राजस्थान विधानसभा",
  ],
} as const;

export type SubjectTopicMap = {
  [K in keyof typeof SUBJECTS_DATA]: (typeof SUBJECTS_DATA)[K][number];
};

export type Subject = keyof typeof SUBJECTS_DATA;
export type Topic<S extends Subject> = (typeof SUBJECTS_DATA)[S][number];

// Helper to keep specific export types if needed for legacy compatibility
// though ideally code should use Topic<"Rajasthan Geography">
export type RajGeographyTopics = Topic<"Rajasthan Geography">;
export type RajHistoryTopics = Topic<"Rajasthan History">;
export type RajArtCultureTopics = Topic<"Rajasthan Art & Culture">;
export type RajPolityPoliticsTopics = Topic<"Rajasthan Polity & Politics">;

export type QuizQuestion<S extends Subject = Subject> = {
  subject: S;
  topic: Topic<S>;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
};

export type QuizSet = {
  id: string;
  subject: Subject;
  topic: Topic<Subject>;
  setNumber: number;
  questions: QuizQuestion[];
  createdAt?: string;
};

export type Quiz = QuizSet; // Alias if needed

