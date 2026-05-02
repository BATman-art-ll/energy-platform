import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
  loading?: boolean;
  className?: string;
  onExport?: () => void;
}

export default function ChartCard({ title, children, loading, className, onExport }: ChartCardProps) {
  return (
    <div className={cn('bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden', className)}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        {onExport && (
          <Button variant="ghost" size="sm" onClick={onExport} className="h-7 px-2 text-gray-500 hover:text-blue-600">
            <Download className="w-3.5 h-3.5 mr-1" />
            导出
          </Button>
        )}
      </div>
      <div className="p-4">
        {loading ? <Skeleton className="h-64 w-full" /> : children}
      </div>
    </div>
  );
}
