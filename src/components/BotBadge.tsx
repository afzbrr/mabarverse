import React from 'react';
import { Bot } from 'lucide-react';

interface BotBadgeProps {
  compact?: boolean;
}

export const BotBadge: React.FC<BotBadgeProps> = ({ compact = false }) => {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-0.5 rounded-md bg-gradient-to-r from-cyan-400 to-indigo-500 font-display font-bold tracking-wide text-white shadow-[0_0_10px_rgba(34,211,238,0.5)] ring-1 ring-cyan-200/70 ${
        compact ? 'px-1.5 py-[1px] text-[9px]' : 'px-2 py-0.5 text-[10px]'
      }`}
    >
      <Bot className={compact ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
      BOT
    </span>
  );
};
