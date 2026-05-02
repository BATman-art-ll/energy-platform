import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  change?: number;
  loading?: boolean;
  onClick?: () => void;
  className?: string;
}

export default function StatCard({ title, value, unit, change, loading, onClick, className }: StatCardProps) {
  if (loading) {
    return (
      <div className={cn('bg-white rounded-xl border border-gray-200 p-4 shadow-sm', className)}>
        <Skeleton className="h-4 w-24 mb-2" />
        <Skeleton className="h-8 w-32" />
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-white rounded-xl border border-gray-200 p-4 shadow-sm transition-all hover:shadow-md',
        onClick && 'cursor-pointer',
        className
      )}
    >
      <p className="text-sm text-gray-500 mb-1">{title}</p>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-gray-900">{value}</span>
        {unit && <span className="text-sm text-gray-500">{unit}</span>}
      </div>
      {change !== undefined && (
        <div className={cn(
          'flex items-center gap-1 mt-1 text-xs',
          change > 0 ? 'text-red-500' : change < 0 ? 'text-green-500' : 'text-gray-400'
        )}>
          {change > 0 ? <ArrowUpRight className="w-3 h-3" /> : change < 0 ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
          <span>较上期 {change > 0 ? '+' : ''}{change}%</span>
        </div>
      )}
    </div>
  );
}
