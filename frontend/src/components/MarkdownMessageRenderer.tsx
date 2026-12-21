import React from 'react';
import { ExternalLink, CheckCircle2, ChevronRight, FileText, Info } from 'lucide-react';

interface MarkdownMessageRendererProps {
  content: string;
  isUser?: boolean;
}

export const MarkdownMessageRenderer: React.FC<MarkdownMessageRendererProps> = ({
  content,
  isUser = false
}) => {
  if (isUser) {
    return <div className="text-xs sm:text-sm leading-relaxed break-words">{content}</div>;
  }

  // Parse lines into structured blocks
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];

  let currentList: { type: 'ul' | 'ol'; items: string[] } | null = null;

  const flushList = (key: number) => {
    if (!currentList) return;
    if (currentList.type === 'ul') {
      blocks.push(
        <ul key={`ul-${key}`} className="space-y-1.5 my-2 pl-2">
          {currentList.items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-800 leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
              <div className="flex-1">{renderInlineFormatting(item)}</div>
            </li>
          ))}
        </ul>
      );
    } else {
      blocks.push(
        <ol key={`ol-${key}`} className="space-y-2 my-2.5">
          {currentList.items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <div className="flex-1">{renderInlineFormatting(item)}</div>
            </li>
          ))}
        </ol>
      );
    }
    currentList = null;
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    // Horizontal Rule
    if (trimmed === '---') {
      flushList(index);
      blocks.push(<hr key={index} className="my-3 border-slate-200" />);
      return;
    }

    // Heading 3 (###)
    if (trimmed.startsWith('### ')) {
      flushList(index);
      const headingText = trimmed.replace(/^###\s+/, '');
      blocks.push(
        <div
          key={index}
          className="mt-3.5 mb-2 px-3 py-1.5 rounded-xl bg-blue-50/90 border border-blue-200 text-blue-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-2xs"
        >
          <span>{renderInlineFormatting(headingText)}</span>
        </div>
      );
      return;
    }

    // Heading 4 (####)
    if (trimmed.startsWith('#### ')) {
      flushList(index);
      const headingText = trimmed.replace(/^####\s+/, '');
      blocks.push(
        <h4
          key={index}
          className="mt-3 mb-1 font-bold text-slate-900 text-xs sm:text-sm border-l-3 border-blue-600 pl-2.5"
        >
          {renderInlineFormatting(headingText)}
        </h4>
      );
      return;
    }

    // Bullet item (- or *)
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const itemText = trimmed.replace(/^[-*]\s+/, '');
      if (currentList && currentList.type === 'ul') {
        currentList.items.push(itemText);
      } else {
        flushList(index);
        currentList = { type: 'ul', items: [itemText] };
      }
      return;
    }

    // Numbered item (1. 2. etc.)
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (numMatch) {
      const itemText = numMatch[2];
      if (currentList && currentList.type === 'ol') {
        currentList.items.push(itemText);
      } else {
        flushList(index);
        currentList = { type: 'ol', items: [itemText] };
      }
      return;
    }

    // Empty line
    if (!trimmed) {
      flushList(index);
      return;
    }

    // Regular paragraph
    flushList(index);
    blocks.push(
      <p key={index} className="my-1.5 text-xs sm:text-sm text-slate-800 leading-relaxed break-words">
        {renderInlineFormatting(trimmed)}
      </p>
    );
  });

  flushList(lines.length);

  return <div className="space-y-1">{blocks}</div>;
};

// Helper: Parse inline markdown (**bold**, `code`, [label](url))
function renderInlineFormatting(text: string): React.ReactNode {
  // Regex to match markdown links: [text](url)
  const linkRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  // Regex for code: `code`
  const codeRegex = /`([^`]+)`/g;
  // Regex for bold: **text**
  const boldRegex = /\*\*([^*]+)\*\*/g;

  // Split and replace links first
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = linkRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(renderBoldAndCode(text.substring(lastIndex, match.index)));
    }
    const label = match[1];
    const url = match[2];
    parts.push(
      <a
        key={match.index}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-blue-700 hover:text-blue-900 font-bold underline underline-offset-2 break-all"
      >
        <span>{label}</span>
        <ExternalLink className="w-3 h-3 shrink-0" />
      </a>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(renderBoldAndCode(text.substring(lastIndex)));
  }

  return parts.length > 0 ? parts : text;
}

function renderBoldAndCode(text: string): React.ReactNode {
  // Replace **bold** and `code`
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, i) => {
    if (token.startsWith('**') && token.endsWith('**')) {
      const boldText = token.slice(2, -2);
      return (
        <strong key={i} className="font-bold text-slate-900">
          {boldText}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`')) {
      const codeText = token.slice(1, -1);
      return (
        <span
          key={i}
          className="font-mono text-[11px] bg-slate-100 px-1.5 py-0.5 rounded text-blue-900 font-semibold border border-slate-200"
        >
          {codeText}
        </span>
      );
    }
    return token;
  });
}
