import React from 'react';
import {
  Banknote,
  CreditCard,
  Droplets,
  ShieldCheck,
  Sprout,
  Store,
  Sun,
  TestTube2,
  Warehouse,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Banknote,
  ShieldCheck,
  CreditCard,
  Droplets,
  TestTube2,
  Sun,
  Store,
  Warehouse,
  Sprout,
};

const BG_MAP: Record<string, string> = {
  emerald: 'bg-emerald-100 text-emerald-800',
  blue: 'bg-blue-100 text-blue-800',
  amber: 'bg-amber-100 text-amber-800',
  cyan: 'bg-cyan-100 text-cyan-800',
  lime: 'bg-lime-100 text-lime-800',
  orange: 'bg-orange-100 text-orange-800',
  teal: 'bg-teal-100 text-teal-800',
  indigo: 'bg-indigo-100 text-indigo-800',
};

export const SchemeIcon: React.FC<{ icon?: string; accent?: string; className?: string }> = ({
  icon = 'Sprout',
  accent = 'emerald',
  className = 'h-12 w-12',
}) => {
  const Icon = ICON_MAP[icon] || Sprout;
  const color = BG_MAP[accent] || BG_MAP.emerald;
  return (
    <div className={`inline-flex shrink-0 items-center justify-center rounded-2xl ${color} ${className}`}>
      <Icon className="h-6 w-6" />
    </div>
  );
};
