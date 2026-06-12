"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChapterReaderProps {
  content: string;
}

export function ChapterReader({ content }: ChapterReaderProps) {
  return (
    <article className="prose prose-slate max-w-none break-words dark:prose-invert prose-pre:overflow-x-auto">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </article>
  );
}
