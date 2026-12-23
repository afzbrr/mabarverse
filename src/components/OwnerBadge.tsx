import React from 'react';
import { Crown } from 'lucide-react';

interface OwnerBadgeProps {
  compact?: boolean;
}

export const OwnerBadge: React.FC<OwnerBadgeProps> = ({ compact = false }) => {
  return (
    <span
      className={`animate-owner-badge inline-flex items-center gap-0.5 rounded-md font-display font-bold tracking-wide text-[#3b1700] shadow-[0_0_12px_rgba(251,191,36,0.75)] ring-1 ring-yellow-200/80 shrink-0 ${
        compact ? 'px-1.5 py-[1px] text-[9px]' : 'px-2 py-0.5 text-[10px]'
      }`}
    >
      <Crown className={compact ? 'h-2.5 w-2.5 fill-amber-900' : 'h-3 w-3 fill-amber-900'} />
      OWNER
    </span>
  );
};
