import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  message?: string;
  subMessage?: string;
}

export default function EmptyState({ message = '暂无数据', subMessage }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
      <Inbox className="w-12 h-12 mb-3 text-gray-300" />
      <p className="text-sm font-medium">{message}</p>
      {subMessage && <p className="text-xs mt-1">{subMessage}</p>}
    </div>
  );
}
