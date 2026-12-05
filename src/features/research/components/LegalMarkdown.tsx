"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { VerifiedCitation } from "@/lib/eli-api";

interface LegalMarkdownProps {
  markdown: string;
  citations: VerifiedCitation[];
  onClickCite: (cit: VerifiedCitation) => void;
  isLight: boolean;
}

const LEADING_DIRECT_ANSWER_RE = /^(#{1,6})\s+\*{0,2}(direct answer|ቀጥተኛ ምላሽ):?\*{0,2}\s*\n*/i;

function renderTextWithCitations(
  text: string,
  citations: VerifiedCitation[],
  onClickCite: (cit: VerifiedCitation) => void,
  isLight: boolean
): React.ReactNode {
  const parts = text.split(/(\[\d+\])/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) => {
    const match = /^\[(\d+)\]$/.exec(part);
    if (!match) return <React.Fragment key={i}>{part}</React.Fragment>;
    const idx = Number(match[1]);
    const cit = citations.find((c) => c.citation_index === idx);
    if (!cit) return <React.Fragment key={i}>{part}</React.Fragment>;
    return (
      <button
        key={i}
        type="button"
        onClick={() => onClickCite(cit)}
        title={`${cit.doc_title_en || cit.doc_code} · p. ${cit.pdf_page_start ?? "N/A"}`}
        className={`inline-flex items-center justify-center mx-0.5 px-1.5 py-0.2 rounded-md text-[11.5px] font-semibold border align-baseline cursor-pointer transition-colors ${
          isLight
            ? "bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100"
            : "bg-teal-950/60 text-teal-300 border-teal-800 hover:bg-teal-900/70"
        }`}
      >
        {idx}
      </button>
    );
  });
}

function decorateChildren(
  children: React.ReactNode,
  citations: VerifiedCitation[],
  onClickCite: (cit: VerifiedCitation) => void,
  isLight: boolean
): React.ReactNode {
  return React.Children.map(children, (child) => {
    if (typeof child === "string") {
      return renderTextWithCitations(child, citations, onClickCite, isLight);
    }
    return child;
  });
}

export function LegalMarkdown({
  markdown,
  citations,
  onClickCite,
  isLight,
}: LegalMarkdownProps) {
  const cleaned = (markdown || "").replace(LEADING_DIRECT_ANSWER_RE, "").trimStart();

  const headingCls = isLight ? "text-[#111827]" : "text-white";
  const subHeadingCls = isLight ? "text-[#1f2937]" : "text-[#e5e7eb]";
  const borderCls = isLight ? "border-[#e2e8f0]" : "border-[#2a2e35]";

  return (
    <div className="space-y-1">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h2 className={`text-[16.5px] font-semibold mt-5 mb-2 tracking-tight ${headingCls}`}>
              {decorateChildren(children, citations, onClickCite, isLight)}
            </h2>
          ),
          h2: ({ children }) => (
            <h2 className={`text-[16.5px] font-semibold mt-5 mb-2 tracking-tight ${headingCls}`}>
              {decorateChildren(children, citations, onClickCite, isLight)}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className={`text-[15.5px] font-semibold mt-5 mb-2 tracking-tight ${headingCls}`}>
              {decorateChildren(children, citations, onClickCite, isLight)}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className={`text-[14.5px] font-semibold mt-4 mb-1.5 tracking-tight ${subHeadingCls}`}>
              {decorateChildren(children, citations, onClickCite, isLight)}
            </h4>
          ),
          h5: ({ children }) => (
            <h5 className={`text-[14px] font-semibold mt-3 mb-1 ${subHeadingCls}`}>
              {decorateChildren(children, citations, onClickCite, isLight)}
            </h5>
          ),
          h6: ({ children }) => (
            <h6 className={`text-[13.5px] font-semibold mt-3 mb-1 ${subHeadingCls}`}>
              {decorateChildren(children, citations, onClickCite, isLight)}
            </h6>
          ),
          p: ({ children }) => (
            <p className="leading-relaxed my-2">
              {decorateChildren(children, citations, onClickCite, isLight)}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-5 space-y-2 my-2.5">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 space-y-2 my-2.5">{children}</ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed">
              {decorateChildren(children, citations, onClickCite, isLight)}
            </li>
          ),
          strong: ({ children }) => (
            <strong className={`font-semibold ${headingCls}`}>
              {decorateChildren(children, citations, onClickCite, isLight)}
            </strong>
          ),
          em: ({ children }) => (
            <em>{decorateChildren(children, citations, onClickCite, isLight)}</em>
          ),
          blockquote: ({ children }) => (
            <blockquote
              className={`border-l-2 border-[#0d9488] pl-3.5 my-3 italic ${
                isLight ? "text-[#475569]" : "text-[#9ca3af]"
              }`}
            >
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-3 overflow-x-auto">
              <table className={`w-full border-collapse text-[13.5px] border ${borderCls}`}>
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th
              className={`border px-3 py-2 text-left font-semibold ${borderCls} ${
                isLight ? "bg-[#f8fafc] text-[#111827]" : "bg-[#16181a] text-white"
              }`}
            >
              {decorateChildren(children, citations, onClickCite, isLight)}
            </th>
          ),
          td: ({ children }) => (
            <td className={`border px-3 py-2 align-top ${borderCls}`}>
              {decorateChildren(children, citations, onClickCite, isLight)}
            </td>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0d9488] underline underline-offset-2 hover:opacity-80"
            >
              {children}
            </a>
          ),
        }}
      >
        {cleaned}
      </ReactMarkdown>
    </div>
  );
}
