"use client";

import { useState, useEffect } from "react"; // Added useEffect
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { type Subject, SUBJECTS_DATA } from "@/types/quiz.types"; // Added SUBJECTS_DATA import
import { useRouter } from "next/navigation";
import { useAtomValue } from "jotai";
import { userAtom, authInitializedAtom } from "@/store/atoms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
const showToast = (msg: string) => alert(msg);

// Local SUBJECTS_DATA removed in favor of imported version

const formSchema = z.object({
  subject: z.string().min(1, "Select a subject"),
  topic: z.string().min(1, "Select a topic"),
  setName: z.string().min(1, "Enter a Set Name (e.g., Set 1)"),
  jsonContent: z.string().min(1, "Please paste JSON content"),
});

// JSON Schema for validation
const questionSchema = z.object({
  question: z.string(),
  options: z.array(z.string()).length(4),
  correctAnswer: z.number().min(0).max(3),
  explanation: z.string().optional(),
});

export default function AddQuestionPage() {
  const router = useRouter();
  const user = useAtomValue(userAtom);
  const authInitialized = useAtomValue(authInitializedAtom);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | "">("");

  // Protect Route
  useEffect(() => {
    if (authInitialized) {
      if (!user || user.role !== "admin") {
        router.push("/");
      }
    }
  }, [user, authInitialized, router]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      subject: "",
      topic: "",
      setName: "",
      jsonContent: "",
    },
  });

  if (!authInitialized || (user && user.role !== "admin")) {
    return null; // Or a loading spinner
  }

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);

    try {
      const json = JSON.parse(values.jsonContent);

      // Validate JSON Structure
      if (!Array.isArray(json))
        throw new Error("JSON must be an array of questions");

      const questions = json.map((q, index) => {
        try {
          const parsed = questionSchema.parse(q);
          return { ...parsed, explanation: parsed.explanation || "" };
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (e) {
          throw new Error(`Invalid format in question #${index + 1}`);
        }
      });

      // Send to API
      const payload = {
        subject: values.subject,
        topic: values.topic,
        setName: values.setName,
        questions,
      };

      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to upload questions");

      showToast(`Successfully uploaded ${questions.length} questions!`);
      form.reset({
        subject: values.subject,
        topic: values.topic,
        setName: "",
        jsonContent: "",
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error(error);
      showToast(error.message || "Invalid JSON content");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="container mx-auto max-w-2xl py-8 px-4">
      <Card>
        <CardHeader>
          <CardTitle>Bulk Questions Upload</CardTitle>
          <CardDescription>Paste your JSON content below.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <Select
                        onValueChange={(val) => {
                          field.onChange(val);
                          setSelectedSubject(val as Subject);
                          form.setValue("topic", "");
                        }}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Subject" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.keys(SUBJECTS_DATA).map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="topic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Topic</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        disabled={!selectedSubject}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Topic" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {selectedSubject &&
                            SUBJECTS_DATA[selectedSubject].map((t) => (
                              <SelectItem key={t} value={t}>
                                {t}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="setName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Set Name/Number</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Set 1, Test A" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="jsonContent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>JSON Content</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Paste your JSON array here..."
                        className="h-64 font-mono text-xs"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Uploading..." : "Upload Questions"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-lg">JSON Format Example</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="bg-slate-100 p-4 rounded text-xs overflow-auto">
            {`[
  {
    "question": "What is the capital of Rajasthan?",
    "options": ["Jaipur", "Jodhpur", "Udaipur", "Kota"],
    "correctAnswer": 0,
    "explanation": "Jaipur is the capital city."
  },
  {
    "question": "Another Question?",
    "options": ["A", "B", "C", "D"],
    "correctAnswer": 1,
    "explanation": "Explanation here."
  }
]`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
