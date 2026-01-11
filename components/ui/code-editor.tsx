"use client";

import { useMemo, useRef } from "react";
import hljs from "highlight.js";
import "highlight.js/styles/atom-one-dark.css";
// Importing styles directly in the component to ensure it's available
// where the component is used, although global import is also fine.

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  placeholder?: string;
  className?: string; // Allow external styling
}

export function CodeEditor({
  value,
  onChange,
  language = "json",
  placeholder = "Enter code here...",
  className = "",
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const codeRef = useRef<HTMLElement>(null);

  const highlightedCode = useMemo(() => {
    if (!value) return "";
    try {
      return hljs.highlight(value, { language }).value;
    } catch (e) {
      console.warn("Highlight.js error:", e);
      return value // Fallback to plain text if highlighting fails
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }
  }, [value, language]);

  // Sync scrolling between textarea and code block
  const handleScroll = () => {
    if (textareaRef.current && codeRef.current) {
      codeRef.current.parentElement!.scrollTop = textareaRef.current.scrollTop;
      codeRef.current.parentElement!.scrollLeft =
        textareaRef.current.scrollLeft;
    }
  };

  // Handle Tab key to insert spaces instead of changing focus
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      const spaces = "  "; // 2 spaces for tab
      const newValue =
        value.substring(0, start) + spaces + value.substring(end);

      onChange(newValue);

      // Move cursor after the inserted spaces (need to do this after render)
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart =
            textareaRef.current.selectionEnd = start + spaces.length;
        }
      }, 0);
    }
  };

  return (
    <div
      className={`relative rounded-md overflow-hidden bg-[#282c34] group ${className}`}
      style={{ minHeight: "300px" }}
    >
      {/* Line Numbers - Optional enhancement, skipping for simplicity/robustness first or implement loosely */}

      {/* Code Display Layer */}
      <pre
        aria-hidden="true"
        className="absolute inset-0 m-0 p-4 font-mono text-sm pointer-events-none overflow-auto"
        style={{
          fontFamily: "monospace",
          lineHeight: "1.5",
        }}
      >
        <code
          ref={codeRef}
          className={`language-${language} block min-h-full`}
          style={{
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
            background: "transparent", // Let parent bg show
            padding: 0,
          }}
          dangerouslySetInnerHTML={{
            __html: highlightedCode || (placeholder ? "" : " "),
          }}
        />
        {/* Show placeholder in code block if empty? No, textarea handles placeholder visually if transparent */}
      </pre>

      {/* Editing Layer */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="absolute inset-0 w-full h-full p-4 font-mono text-sm bg-transparent text-transparent caret-white resize-none outline-none focus:ring-1 focus:ring-indigo-500/50 rounded-md"
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        style={{
          fontFamily: "monospace",
          lineHeight: "1.5",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          // Text color is transparent so we see the code behind.
          // Caret color is white so we see the cursor.
          color: "transparent",
          caretColor: "white",
        }}
      />

      {/* Placeholder styling support when empty */}
      {!value && (
        <div className="absolute top-4 left-4 text-slate-500 font-mono text-sm pointer-events-none">
          {placeholder}
        </div>
      )}
    </div>
  );
}
