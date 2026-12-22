"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

// import "highlight.js/styles/github-dark.css"; // TODO: missing file find out what to do with this import

type MarkdownMessageProps = {
  content: string;
};

export function MarkdownMessage({
  content,
}: MarkdownMessageProps) {
  return (
    <div className="prose prose-sm max-w-none dark:prose-invert">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          a: ({ children, ...props }) => (
            <a
              {...props}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium underline underline-offset-4"
            >
              {children}
            </a>
          ),

          pre: ({ children }) => (
            <pre className="my-4 overflow-x-auto rounded-xl border bg-muted/50 p-4">
              {children}
            </pre>
          ),

          code: ({ className, children, ...props }) => {
            const isInline = !className;

            if (isInline) {
              return (
                <code
                  {...props}
                  className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]"
                >
                  {children}
                </code>
              );
            }

            return (
              <code
                {...props}
                className={`${className ?? ""} font-mono text-[13px]`}
              >
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}