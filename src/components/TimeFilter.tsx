import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

export type QuickOption = '日' | '周' | '月' | '自定义';

interface TimeFilterProps {
  onQuery?: (quick: QuickOption, startDate: string, endDate: string) => void;
  className?: string;
}

/** 获取本周周一 */
function getMonday(d: Date): Date {
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.getFullYear(), d.getMonth(), diff);
}

/** 获取本周周日 */
function getSunday(d: Date): Date {
  const mon = getMonday(d);
  return new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
}

/** 获取月初 */
function getMonthStart(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

/** 获取月末 */
function getMonthEnd(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}

/** Date -> YYYY-MM-DD */
function fmt(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** 根据快捷选项计算基准日期 */
function calcBaseDate(quick: QuickOption, refDate?: string): string {
  const today = new Date();
  switch (quick) {
    case '日':
      return fmt(today);
    case '周':
      return fmt(getMonday(refDate ? new Date(refDate) : today));
    case '月':
      return fmt(getMonthStart(refDate ? new Date(refDate) : today));
    case '自定义':
      return refDate || fmt(today);
  }
}

/** 根据快捷选项+日期计算起止范围 */
export function calcRange(quick: QuickOption, date: string): { start: string; end: string } {
  const d = new Date(date);
  switch (quick) {
    case '日': {
      return { start: date, end: date };
    }
    case '周': {
      const mon = getMonday(d);
      const sun = getSunday(d);
      return { start: fmt(mon), end: fmt(sun) };
    }
    case '月': {
      const start = getMonthStart(d);
      const end = getMonthEnd(d);
      return { start: fmt(start), end: fmt(end) };
    }
    case '自定义': {
      return { start: date, end: date };
    }
  }
}

export default function TimeFilter({ onQuery, className }: TimeFilterProps) {
  const [quick, setQuick] = useState<QuickOption>('日');
  const [date, setDate] = useState('');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  // 初始化
  useEffect(() => {
    const base = calcBaseDate('日');
    setDate(base);
    if (onQuery) onQuery('日', base, base);
  }, []);


  const handleQuick = (q: QuickOption) => {
    setQuick(q);
    const base = calcBaseDate(q, date);
    setDate(base);
    if (q !== '自定义') {
      const { start, end } = calcRange(q, base);
      if (onQuery) onQuery(q, start, end);
    }
  };

  const handleDateChange = (d: string) => {
    setDate(d);
    if (quick !== '自定义') {
      const { start, end } = calcRange(quick, d);
      if (onQuery) onQuery(quick, start, end);
    }
  };

  const options: QuickOption[] = ['日', '周', '月', '自定义'];

  return (
    <div className={cn('flex items-center gap-2 flex-wrap', className)}>
      {/* 快捷选项按钮组 */}
      <div className="flex rounded-lg border overflow-hidden h-9">
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => handleQuick(opt)}
            className={cn(
              'px-4 py-1.5 text-sm font-medium transition-colors border-r last:border-r-0 flex items-center justify-center',
              quick === opt
                ? 'bg-blue-500 text-white border-blue-500'
                : 'bg-white text-gray-600 hover:bg-gray-50 border-gray-200'
            )}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* 日期选择框 */}
      {quick !== '自定义' ? (
        <div className="relative">
          <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <Input
            type="date"
            value={date}
            onChange={(e) => handleDateChange(e.target.value)}
            className="w-44 pl-9 h-9 text-sm"
          />
        </div>
      ) : (
        <>
          <div className="relative">
            <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <Input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              placeholder="开始日期"
              className="w-36 pl-9 h-9 text-sm"
            />
          </div>
          <span className="text-gray-400 text-sm">~</span>
          <div className="relative">
            <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <Input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              placeholder="结束日期"
              className="w-36 pl-9 h-9 text-sm"
            />
          </div>
        </>
      )}
    </div>
  );
}
