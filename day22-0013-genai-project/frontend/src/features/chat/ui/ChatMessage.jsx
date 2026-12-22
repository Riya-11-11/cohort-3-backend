import Icon from "../../../shared/components/Icon.jsx";
import ReactMarkdown from "react-markdown"; //parses the Markdown syntax in content.
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import remarkGfm from "remark-gfm";
import { useState } from "react";

function CodeBlock({ children }) {
  const [copied, setCopied] = useState(false);

  function getTextContent(node) {
    if (typeof node === "string" || typeof node === "number") {
      return String(node);
    }

    if (Array.isArray(node)) {
      return node.map(getTextContent).join("");
    }

    if (node?.props?.children) {
      return getTextContent(node.props.children);
    }

    return "";
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(getTextContent(children));

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Failed to copy code:", error);
    }
  }

  return (
    <div className="relative my-4">
      <button
        onClick={handleCopy}
        className="absolute right-3 top-3 rounded-md bg-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/20"
      >
        {copied ? "Copied!" : "Copy"}
      </button>

      <pre className="overflow-x-auto rounded-xl border border-marketing-line bg-black/30 p-4 text-sm">
        {children}
      </pre>
    </div>
  );
}

function ChatMessage({ role, content }) {
  const isUser = role === "user";

  return (
    <article
      className={`flex min-w-0 items-start gap-3 ${
        isUser ? "justify-end" : "justify-start"
      } sm:gap-4`}
    >
      {!isUser && (
        <span className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-2xl border border-violet/20 bg-gradient-to-br from-violet/15 to-electric/10 text-violet shadow-sm ring-1 ring-white/5">
          <Icon className="h-[18px] w-[18px]" name="sparkles" />
        </span>
      )}
      <div
        className={`min-w-0 break-words ${
          isUser
            ? "max-w-[88%] rounded-[1.5rem] rounded-br-lg border border-electric/25 bg-gradient-to-br from-electric/15 via-violet/10 to-cyan/5 px-4 py-3.5 text-marketing-ink shadow-[0_8px_24px_rgb(3_8_24_/_10%)] sm:max-w-[78%] sm:px-5 sm:py-4"
            : "max-w-3xl flex-1 rounded-2xl border border-marketing-line/70 bg-marketing-panel/55 px-4 py-4 shadow-[0_8px_24px_rgb(3_8_24_/_6%)] sm:px-5 sm:py-5"
        }`}
      >
        {!isUser && (
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-marketing-muted">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-violet"
            />
            Downboot AI
          </p>
        )}
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight]} //When it process the HTML-like syntax tree, apply syntax highlighting to the code blocks
          components={{
            pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,

            table: ({ children }) => (
              <div className="my-5 w-full overflow-x-auto rounded-xl border border-marketing-line">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  {children}
                </table>
              </div>
            ),

            th: ({ children }) => (
              <th className="border border-marketing-line bg-black/30 px-4 py-3 text-left font-semibold text-marketing-ink">
                {children}
              </th>
            ),

            td: ({ children }) => (
              <td className="border border-marketing-line px-4 py-3 align-top leading-6 text-marketing-muted">
                {children}
              </td>
            ),

            h1: ({ children }) => (
              <h1 className="mb-4 mt-6 text-2xl font-bold text-marketing-ink">
                {children}
              </h1>
            ),

            h2: ({ children }) => (
              <h2 className="mb-3 mt-5 text-xl font-semibold text-marketing-ink">
                {children}
              </h2>
            ),

            h3: ({ children }) => (
              <h3 className="mb-2 mt-4 text-lg font-semibold text-marketing-ink">
                {children}
              </h3>
            ),

            p: ({ children }) => (
              <p className="mb-4 text-sm leading-7 text-marketing-ink sm:text-base">
                {children}
              </p>
            ),

            ul: ({ children }) => (
              <ul className="my-3 list-disc list-outside space-y-2 pl-6 marker:text-violet">
                {children}
              </ul>
            ),

            ol: ({ children }) => (
              <ol className="my-3 list-decimal list-outside space-y-2 pl-6 marker:text-violet">
                {children}
              </ol>
            ),
            li: ({ children }) => (
              <li className="pl-1 text-sm leading-7 text-marketing-ink marker:text-violet sm:text-base">
                {children}
              </li>
            ),

            a: ({ children, href }) => (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-violet underline decoration-violet/40 underline-offset-4 transition-colors hover:text-electric"
              >
                {children}
              </a>
            ),
            code: ({ children, className, ...props }) => (
              //className preserves existing CSS classes, including classes added by the syntax-highlighting plugin.

              //...props passes other properties to the HTML element instead of discarding them.

              <code
                className={`rounded-md bg-black/20 px-1.5 py-0.5 font-mono text-sm text-violet-300 ${className || ""}`}
                {...props}
              >
                {children}
              </code>
            ),
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </article>
  );
}

export default ChatMessage;
