"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { Upload, FileJson, AlertCircle } from "lucide-react";

export default function AddWordsPage() {
  const [jsonInput, setJsonInput] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedCount, setParsedCount] = useState(0);

  const handleJsonChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setJsonInput(val);
    setError(null);

    if (!val.trim()) {
      setParsedCount(0);
      return;
    }

    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) {
        setParsedCount(parsed.length);
      } else {
        setError("Input must be an array of objects [...]");
        setParsedCount(0);
      }
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (e) {
      // Don't show error immediately while typing
    }
  };

  const handleUpload = async () => {
    setLoading(true);
    setError(null);

    try {
      const words = JSON.parse(jsonInput);
      if (!Array.isArray(words)) throw new Error("Root must be an array");

      // Basic validation of fields
      const valid = words.every((w) => w.text && w.definition);
      if (!valid)
        throw new Error("Some items are missing 'text' or 'definition'");

      const res = await fetch("/api/words", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ words }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      toast.success(`Successfully uploaded ${data.count} words`);
      setJsonInput("");
      setParsedCount(0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      setError(e.message);
      toast.error("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-8 max-w-4xl pb-24">
      <h1 className="text-3xl font-bold mb-8">Upload Vocabulary</h1>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>JSON Input</CardTitle>
            <CardDescription>
              Paste your array of word objects here.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 mt-0 text-sm text-muted-foreground bg-slate-50 dark:bg-slate-800 px-3 py-2 rounded-lg border">
                <FileJson className="w-4 h-4" />
                {parsedCount > 0 ? (
                  <span className="text-green-600 font-bold">
                    {parsedCount} words detected
                  </span>
                ) : (
                  <span>Waiting for valid JSON...</span>
                )}
              </div>
            </div>

            <Textarea
              placeholder='[{"text": "Abundant", "definition": "Present in great quantity", "examples": [{"sentence": "Water is abundant here."}]}]'
              className="min-h-100 font-mono text-sm"
              value={jsonInput}
              onChange={handleJsonChange}
            />

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              className="w-full"
              onClick={handleUpload}
              disabled={loading || parsedCount === 0}
            >
              {loading ? (
                "Uploading..."
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" /> Upload Words
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Format Guide</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground space-y-2">
              <p>Ensure your JSON follows this exact structure:</p>
              <pre className="bg-slate-100 dark:bg-slate-900 p-2 rounded overflow-x-auto">
                {`[
  {
    "text": "Immaculate",
    "definition": "Perfectly clean, neat, or tidy.",
    "hindiSynonyms": ["निर्मल", "स्वच्छ"],
    "englishSynonyms": ["Spotless", "Flawless"],
    "examples": [
       {"sentence": "His white shirt was immaculate."}
    ]
  }
]`}
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
