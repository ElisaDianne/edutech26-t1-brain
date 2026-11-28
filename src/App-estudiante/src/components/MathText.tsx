import { memo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

const REMARK_PLUGINS = [remarkGfm, remarkMath];
const REHYPE_PLUGINS: Parameters<typeof ReactMarkdown>[0]["rehypePlugins"] = [
  [rehypeKatex, { output: "htmlAndMathml", throwOnError: false, strict: "ignore" }],
];

interface MathTextProps {
  content: string;
  className?: string;
  inline?: boolean;
}

/**
 * Renders safe Markdown + KaTeX (MathML + HTML) without raw HTML parsing or dangerouslySetInnerHTML.
 * External links always open in a new tab with rel="noopener noreferrer".
 */
export const MathText = memo(function MathText({
  content,
  className = "",
  inline = false,
}: MathTextProps) {
  return (
    <div className={`ecos-markdown break-words ${inline ? "inline" : ""} ${className}`}>
      <ReactMarkdown
        remarkPlugins={REMARK_PLUGINS}
        rehypePlugins={REHYPE_PLUGINS}
        components={{
          p: ({ children }) => (inline ? <span>{children}</span> : <p>{children}</p>),
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div className="my-2 w-full overflow-x-auto">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
});

/** Renders a standalone LaTeX expression safely via MathText without dangerouslySetInnerHTML. */
export const KatexFormula = memo(function KatexFormula({
  latex,
  className = "",
}: {
  latex: string;
  className?: string;
}) {
  const normalized = latex.trim();
  if (!normalized) return null;
  const wrapped = normalized.includes("$") ? normalized : `$${normalized}$`;
  return <MathText content={wrapped} inline className={className} />;
});