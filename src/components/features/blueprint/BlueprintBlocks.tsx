import React from 'react';
import type { Block } from '../../../services/blueprint/compiler';

/** Renders `code` spans in the interface font. Everything stays plain text. */
export const Inline: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/`([^`\n]+)`/).map((part, index) =>
      index % 2 === 1 ? (
        <code key={index} className="rounded bg-surface-elevated px-1 py-0.5 font-sans font-medium text-ink [overflow-wrap:anywhere]">
          {part}
        </code>
      ) : (
        part
      )
    )}
  </>
);

const HEADING_STYLES = {
  1: 'text-xl font-bold tracking-tight',
  2: 'pt-5 text-base font-bold',
  3: 'pt-1.5 text-sm font-semibold',
} as const;

export const BlockView: React.FC<{ block: Block }> = ({ block }) => {
  switch (block.kind) {
    case 'heading': {
      const Tag = ({ 1: 'h3', 2: 'h4', 3: 'h5' } as const)[block.level];
      return <Tag className={`${HEADING_STYLES[block.level]} break-words text-ink`}>{block.text}</Tag>;
    }
    case 'paragraph':
      return (
        <p className="whitespace-pre-line break-words">
          <Inline text={block.text} />
        </p>
      );
    case 'list': {
      const List = block.style === 'number' ? 'ol' : 'ul';
      const marker = { bullet: 'list-disc pl-5', number: 'list-decimal pl-5', check: 'list-none' }[block.style];
      return (
        <List className={`${marker} space-y-1 marker:text-ink-muted`}>
          {block.items.map((item, index) => (
            <li key={index} className={block.style === 'check' ? 'flex gap-2.5' : 'break-words'}>
              {block.style === 'check' && (
                <span className="mt-1 size-4 shrink-0 rounded border border-control-line" aria-hidden="true" />
              )}
              <span className="min-w-0 break-words">
                <Inline text={item} />
              </span>
            </li>
          ))}
        </List>
      );
    }
    case 'table':
      return (
        // Wide tables scroll sideways on phones, so the keyboard has to reach them too.
        <div role="group" aria-label={block.head.join(', ')} tabIndex={0} className="overflow-x-auto -outline-offset-2">
          <table className="w-full text-left">
            <thead>
              <tr>
                {block.head.map((cell) => (
                  <th key={cell} scope="col" className="border-b border-hairline-strong py-2 pr-4 font-semibold text-ink">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, index) => (
                    <td key={index} className="min-w-24 border-b border-hairline py-2 pr-4 align-top [overflow-wrap:anywhere]">
                      <Inline text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
};
