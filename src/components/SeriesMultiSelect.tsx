import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { seriesList } from '@/data/mock';
import { ChevronDown } from 'lucide-react';

interface SeriesMultiSelectProps {
  value: string[];
  onChange: (val: string[]) => void;
  className?: string;
}

export default function SeriesMultiSelect({ value, onChange, className = 'w-44' }: SeriesMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const allSelected = value.length === seriesList.length;

  const toggleAll = () => {
    onChange(allSelected ? [] : [...seriesList]);
  };

  const toggleOne = (s: string) => {
    onChange(value.includes(s) ? value.filter(x => x !== s) : [...value, s]);
  };

  const label = allSelected
    ? '全部'
    : value.length === 0
      ? '未选择'
      : `已选 ${value.length} 个`;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={`${className} justify-between text-sm font-normal`}
        >
          {label}
          <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-2" align="start">
        <div className="space-y-1 max-h-72 overflow-y-auto">
          <label className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-gray-50 cursor-pointer">
            <Checkbox checked={allSelected} onCheckedChange={toggleAll} />
            <span className="text-sm font-medium">全部</span>
          </label>
          <div className="border-t border-gray-100 my-1" />
          {seriesList.map(s => (
            <label key={s} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-gray-50 cursor-pointer">
              <Checkbox checked={value.includes(s)} onCheckedChange={() => toggleOne(s)} />
              <span className="text-sm text-gray-700">{s}</span>
            </label>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
