import React, { useState } from "react";
import { Copy, Check, Terminal } from "lucide-react";

interface MarkdownMessageProps {
  content: string;
  isUser?: boolean;
}

interface CodeBlockProps {
  key?: React.Key;
  language: string;
  code: string;
}

function CodeBlock({ language, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-slate-700/60 bg-[#090d16] text-slate-200 text-xs shadow-md">
      {/* Code block header */}
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-[#0f172a] border-b border-slate-800 text-[11px] text-slate-400 font-mono">
        <div className="flex items-center gap-1.5">
          <Terminal className="w-3.5 h-3.5 text-indigo-400" />
          <span className="font-semibold text-slate-300 lowercase">{language || "text"}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition cursor-pointer text-[10px]"
          title="Copy code to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>

      {/* Code contents */}
      <div className="p-3.5 overflow-x-auto font-mono text-[11.5px] leading-relaxed scrollbar-thin">
        <pre className="m-0 p-0">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}

// Simple, safe Markdown parser
export default function MarkdownMessage({ content, isUser = false }: MarkdownMessageProps) {
  if (!content) return null;

  // Split content by code blocks
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    const textBefore = content.substring(lastIndex, match.index);
    if (textBefore) {
      parts.push(renderTextMarkdown(textBefore, `text-${lastIndex}`, isUser));
    }

    const language = match[1] || "code";
    const code = match[2];
    parts.push(
      <CodeBlock key={`code-${match.index}`} language={language} code={code} />
    );

    lastIndex = match.index + match[0].length;
  }

  const remaining = content.substring(lastIndex);
  if (remaining) {
    parts.push(renderTextMarkdown(remaining, `text-${lastIndex}`, isUser));
  }

  return <div className={`markdown-body select-text ${isUser ? "text-white" : ""}`}>{parts}</div>;
}

function renderTextMarkdown(text: string, keyPrefix: string, isUser: boolean): React.ReactNode {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let inList: "ul" | "ol" | null = null;
  let listItems: React.ReactNode[] = [];

  const flushList = (idx: number) => {
    if (inList === "ul") {
      elements.push(
        <ul key={`${keyPrefix}-ul-${idx}`} className="list-disc pl-5 my-2 space-y-1">
          {listItems}
        </ul>
      );
    } else if (inList === "ol") {
      elements.push(
        <ol key={`${keyPrefix}-ol-${idx}`} className="list-decimal pl-5 my-2 space-y-1">
          {listItems}
        </ol>
      );
    }
    inList = null;
    listItems = [];
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    // Headers
    if (trimmed.startsWith("### ")) {
      flushList(idx);
      elements.push(
        <h3 key={`${keyPrefix}-h3-${idx}`} className="font-bold text-sm mt-3 mb-1 text-inherit">
          {renderInlineStyles(trimmed.slice(4))}
        </h3>
      );
      return;
    }
    if (trimmed.startsWith("## ")) {
      flushList(idx);
      elements.push(
        <h2 key={`${keyPrefix}-h2-${idx}`} className="font-bold text-base mt-4 mb-1 text-inherit">
          {renderInlineStyles(trimmed.slice(3))}
        </h2>
      );
      return;
    }
    if (trimmed.startsWith("# ")) {
      flushList(idx);
      elements.push(
        <h1 key={`${keyPrefix}-h1-${idx}`} className="font-extrabold text-lg mt-4 mb-1 text-inherit">
          {renderInlineStyles(trimmed.slice(2))}
        </h1>
      );
      return;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      flushList(idx);
      elements.push(
        <blockquote key={`${keyPrefix}-bq-${idx}`} className="border-l-2 border-indigo-500 pl-3 my-2 text-inherit opacity-90 italic">
          {renderInlineStyles(trimmed.slice(2))}
        </blockquote>
      );
      return;
    }

    // Unordered List
    if (/^[-*•]\s+/.test(trimmed)) {
      if (inList !== "ul") flushList(idx);
      inList = "ul";
      const itemText = trimmed.replace(/^[-*•]\s+/, "");
      listItems.push(
        <li key={`li-${idx}`} className="text-inherit">
          {renderInlineStyles(itemText)}
        </li>
      );
      return;
    }

    // Ordered List
    if (/^\d+\.\s+/.test(trimmed)) {
      if (inList !== "ol") flushList(idx);
      inList = "ol";
      const itemText = trimmed.replace(/^\d+\.\s+/, "");
      listItems.push(
        <li key={`li-${idx}`} className="text-inherit">
          {renderInlineStyles(itemText)}
        </li>
      );
      return;
    }

    // Normal line or empty line
    flushList(idx);
    if (!trimmed) {
      elements.push(<div key={`empty-${idx}`} className="h-2" />);
      return;
    }

    elements.push(
      <p key={`${keyPrefix}-p-${idx}`} className="my-1.5 leading-relaxed text-inherit">
        {renderInlineStyles(line)}
      </p>
    );
  });

  flushList(lines.length);
  return <React.Fragment key={keyPrefix}>{elements}</React.Fragment>;
}

// Inline formatting (bold, italic, code, links)
function renderInlineStyles(text: string): React.ReactNode {
  // Split by inline code first
  const codeParts = text.split(/(`[^`]+`)/g);

  return codeParts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={i}
          className="font-mono text-[11.5px] px-1.5 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800/80 text-indigo-600 dark:text-indigo-300 border border-slate-300/40 dark:border-slate-700/60"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    // Process bold (**text**)
    const boldParts = part.split(/(\*\*[^*]+\*\*)/g);
    return boldParts.map((bPart, j) => {
      if (bPart.startsWith("**") && bPart.endsWith("**") && bPart.length > 4) {
        return <strong key={`${i}-${j}`} className="font-bold text-inherit">{bPart.slice(2, -2)}</strong>;
      }

      // Process italic (*text*)
      const italicParts = bPart.split(/(\*[^*]+\*)/g);
      return italicParts.map((itPart, k) => {
        if (itPart.startsWith("*") && itPart.endsWith("*") && itPart.length > 2) {
          return <em key={`${i}-${j}-${k}`} className="italic text-inherit">{itPart.slice(1, -1)}</em>;
        }
        return itPart;
      });
    });
  });
}
