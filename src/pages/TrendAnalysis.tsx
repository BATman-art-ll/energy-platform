import { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import ChartCard from '@/components/ChartCard';
import EmptyState from '@/components/EmptyState';
import { mockVehicles, generateTrendData, randomBetween } from '@/data/mock';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceDot,
} from 'recharts';
import { Search, Loader2, X, RotateCcw, ChevronRight } from 'lucide-react';
import TimeFilter from '@/components/TimeFilter';

type TimeRange = '近7天' | '近30天' | '自定义';

interface MutantPoint {
  index: number;
  date: string;
  value: number;
  magnitude: number;
}

function detectMutants(data: { date: string; value: number }[]): MutantPoint[] {
  const mutants: MutantPoint[] = [];
  for (let i = 2; i < data.length; i++) {
    const avgPrev = (data[i - 2].value + data[i - 1].value) / 2;
    const change = Math.abs((data[i].value - avgPrev) / avgPrev) * 100;
    if (change > 20) {
      mutants.push({ index: i, date: data[i].date, value: data[i].value, magnitude: Math.round(change * 10) / 10 });
    }
  }
  return mutants;
}

function genData(days: number, base: number) {
  const data = generateTrendData(days, base).map(d => ({
    date: d.date,
    value: Math.round(d.value * 10) / 10,
  }));
  return data;
}

export default function TrendAnalysis() {
  const [timeRange, setTimeRange] = useState<TimeRange>('近7天');
  const [vin, setVin] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasData, setHasData] = useState(true);

  // 单车趋势数据
  const [singleData, setSingleData] = useState<any[]>([]);
  const [mutants, setMutants] = useState<MutantPoint[]>([]);

  // 对比车辆
  const [compareVins, setCompareVins] = useState<string[]>([]);
  const [compareDataMap, setCompareDataMap] = useState<Record<string, any[]>>({});
  const [hiddenVins, setHiddenVins] = useState<Set<string>>(new Set());
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [searchVin, setSearchVin] = useState('');

  // 行程列表抽屉（双击突变点）
  const [tripSheetOpen, setTripSheetOpen] = useState(false);
  const [tripList, setTripList] = useState<any[]>([]);

  const queryRef = useRef(false);

  // 模拟查询
  const handleQuery = useCallback(() => {
    if (queryRef.current) return;
    queryRef.current = true;
    setLoading(true);
    setTimeout(() => {
      const days = timeRange === '近7天' ? 7 : 30;
      const base = genData(days, 85);
      setSingleData(base);
      setMutants(detectMutants(base));

      // 为对比车辆生成数据
      const newMap: Record<string, any[]> = {};
      compareVins.forEach((cv, i) => {
        newMap[cv] = genData(days, 78 + i * 4);
      });
      setCompareDataMap(newMap);

      setHasData(base.length > 0);
      setLoading(false);
      queryRef.current = false;
    }, 1500);
  }, [timeRange, compareVins]);

  // 初始化
  useEffect(() => {
    handleQuery();
  }, []);

  const handleReset = () => {
    setTimeRange('近7天');
    setVin('');

    setCompareVins([]);
    setCompareDataMap({});
    setHiddenVins(new Set());
    setTimeout(() => handleQuery(), 0);
  };

  const addCompareVin = (v: string) => {
    if (compareVins.length >= 5) return;
    if (compareVins.includes(v)) return;
    const next = [...compareVins, v];
    setCompareVins(next);
    setHiddenVins(prev => {
      const n = new Set(prev);
      n.delete(v);
      return n;
    });
    setAddDialogOpen(false);
    setSearchVin('');
  };

  const removeCompareVin = (v: string) => {
    setCompareVins(prev => prev.filter(x => x !== v));
    setCompareDataMap(prev => {
      const n = { ...prev };
      delete n[v];
      return n;
    });
    setHiddenVins(prev => {
      const n = new Set(prev);
      n.delete(v);
      return n;
    });
  };

  const toggleVinVisibility = (v: string) => {
    setHiddenVins(prev => {
      const n = new Set(prev);
      if (n.has(v)) n.delete(v);
      else n.add(v);
      return n;
    });
  };

  const handleDoubleClickMutant = (m: MutantPoint) => {
    const trips = Array.from({ length: 5 }, (_, i) => ({
      id: `trip-${i}`,
      startTime: `${m.date} 08:0${i}`,
      endTime: `${m.date} 09:3${i}`,
      mileage: randomBetween(10, 80).toFixed(1),
      energy: randomBetween(2, 15).toFixed(1),
    }));
    setTripList(trips);
    setTripSheetOpen(true);
  };

  // 合并后的多车对比数据
  const allDates = singleData.map(d => d.date);
  const multiCombined = allDates.map(date => {
    const point: Record<string, any> = { date };
    const base = singleData.find(d => d.date === date);
    point.value = base?.value ?? null;
    compareVins.forEach(cv => {
      const cd = compareDataMap[cv]?.find((d: any) => d.date === date);
      point[cv] = cd?.value ?? null;
    });
    return point;
  });

  const isMaxCompare = compareVins.length >= 5;

  return (
    <div className="space-y-4">
      {/* ─── 筛选区 ─── */}
      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-4 flex flex-wrap gap-3 items-end">
          {/* 时间范围 */}
          <div>
            <label className="text-xs text-gray-500 mb-1 block">时间范围</label>
            <TimeFilter onQuery={(_q, _s, _e) => handleQuery()} />
          </div>

          {/* VIN输入框 */}
          <div>
            <label className="text-xs text-gray-500 mb-1 block">VIN</label>
            <Input
              placeholder="请输入VIN码"
              value={vin}
              onChange={e => setVin(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleQuery(); }}
              className="w-[240px] text-sm font-mono"
            />
          </div>

          {/* 查询按钮 */}
          <Button
            size="sm"
            className="bg-blue-600 hover:bg-blue-700"
            onClick={handleQuery}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                加载中...
              </>
            ) : (
              <>
                <Search className="w-3.5 h-3.5 mr-1" />
                查询
              </>
            )}
          </Button>

          {/* 添加对比车辆 */}
          <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
            <DialogTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                disabled={isMaxCompare}
                className={`gap-1 ${isMaxCompare ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                添加对比车辆
                {compareVins.length > 0 && (
                  <Badge variant="secondary" className="ml-1 text-[10px] px-1.5 py-0 h-4">
                    {compareVins.length}/5
                  </Badge>
                )}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-sm">
              <DialogHeader><DialogTitle>添加对比车辆（最多5辆）</DialogTitle></DialogHeader>
              <div className="space-y-3 pt-2">
                <div className="text-xs text-gray-500">已选 {compareVins.length}/5 辆</div>
                <Input
                  placeholder="搜索VIN码"
                  value={searchVin}
                  onChange={e => setSearchVin(e.target.value)}
                  className="text-sm"
                />
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {mockVehicles
                    .filter(v => !compareVins.includes(v.vin))
                    .filter(v => v.vin.toLowerCase().includes(searchVin.toLowerCase()))
                    .slice(0, 8)
                    .map(v => (
                      <button
                        key={v.vin}
                        onClick={() => addCompareVin(v.vin)}
                        className="w-full text-left px-3 py-2 text-sm rounded hover:bg-blue-50 border border-transparent hover:border-blue-200 transition-colors"
                      >
                        {v.vin} <span className="text-gray-400 text-xs ml-1">{v.model}</span>
                      </button>
                    ))}
                  {mockVehicles.filter(v => !compareVins.includes(v.vin)).length === 0 && (
                    <div className="text-xs text-gray-400 text-center py-4">无可添加车辆</div>
                  )}
                </div>
                {compareVins.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {compareVins.map(v => (
                      <span key={v} className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs">
                        {v}
                        <button onClick={() => removeCompareVin(v)} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>

          {/* 重置按钮 */}
          <Button size="sm" variant="outline" onClick={handleReset} className="gap-1">
            <RotateCcw className="w-3.5 h-3.5" />
            重置
          </Button>
        </CardContent>
      </Card>

      {/* ─── 单车能耗-时间序列趋势图 ─── */}
      <ChartCard
        title="单车能耗-时间序列趋势图"
        onExport={() => {}}
      >
        {loading ? (
          <Skeleton className="h-80 w-full" />
        ) : !hasData ? (
          <EmptyState message="该车辆在选定时间范围内无行程数据" />
        ) : (
          <>
            {/* 突变点提示 */}
            {mutants.length > 0 && (
              <div className="mb-2 text-xs text-amber-600 bg-amber-50 rounded px-2 py-1 inline-flex items-center gap-1">
                <span>检测到 {mutants.length} 个能耗突变点，可双击查看详情</span>
              </div>
            )}
            <ResponsiveContainer width="100%" height={340}>
              <LineChart data={singleData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  angle={singleData.length > 15 ? -30 : 0}
                  textAnchor={singleData.length > 15 ? 'end' : 'middle'}
                  height={singleData.length > 15 ? 50 : 30}
                />
                <YAxis unit=" kWh/100km" />
                <Tooltip
                  formatter={(value: any) => [`${value} kWh/100km`, '平均能耗']}
                  labelFormatter={(label) => `日期: ${label}`}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={(props: any) => {
                    const isMutant = mutants.some(m => m.date === props.payload.date);
                    if (!isMutant) return <circle cx={props.cx} cy={props.cy} r={0} />;
                    return (
                      <circle
                        cx={props.cx}
                        cy={props.cy}
                        r={5}
                        fill="#ef4444"
                        stroke="white"
                        strokeWidth={2}
                        style={{ cursor: 'pointer' }}
                        onDoubleClick={() => {
                          const m = mutants.find(x => x.date === props.payload.date);
                          if (m) handleDoubleClickMutant(m);
                        }}
                      />
                    );
                  }}
                  activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2, fill: 'white' }}
                />
                {/* ReferenceDot for mutants with label */}
                {mutants.map((m, i) => (
                  <ReferenceDot
                    key={i}
                    x={m.date}
                    y={m.value}
                    r={5}
                    fill="#ef4444"
                    stroke="white"
                    strokeWidth={2}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </>
        )}
      </ChartCard>

      {/* ─── 多车趋势对比视图 ─── */}
      {compareVins.length > 0 && (
        <ChartCard
          title="多车趋势对比视图"
          onExport={() => {}}
        >
          {loading ? (
            <Skeleton className="h-80 w-full" />
          ) : (
            <>
              {/* 自定义图例 */}
              <div className="flex flex-wrap gap-2 mb-3">
                {/* 当前车辆 */}
                <button
                  onClick={() => toggleVinVisibility('__main__')}
                  className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-colors ${
                    hiddenVins.has('__main__')
                      ? 'bg-gray-100 text-gray-400 line-through'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  当前车辆
                </button>
                {/* 对比车辆 */}
                {compareVins.map((cv, i) => {
                  const colors = ['#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
                  const hidden = hiddenVins.has(cv);
                  const noData = !compareDataMap[cv] || compareDataMap[cv].length === 0;
                  return (
                    <button
                      key={cv}
                      onClick={() => toggleVinVisibility(cv)}
                      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-colors ${
                        hidden ? 'bg-gray-100 text-gray-400 line-through' : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colors[i % colors.length] }} />
                      {cv.slice(-6)}
                      {noData && <span className="text-gray-400">（无数据）</span>}
                      <span
                        onClick={(e) => { e.stopPropagation(); removeCompareVin(cv); }}
                        className="ml-1 text-gray-400 hover:text-red-500 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </span>
                    </button>
                  );
                })}
              </div>

              <ResponsiveContainer width="100%" height={340}>
                <LineChart data={multiCombined}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis unit=" kWh/100km" />
                  <Tooltip />
                  {!hiddenVins.has('__main__') && (
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      name="当前车辆"
                      dot={false}
                      connectNulls={false}
                    />
                  )}
                  {compareVins.map((cv, i) => {
                    if (hiddenVins.has(cv)) return null;
                    const colors = ['#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
                    return (
                      <Line
                        key={cv}
                        type="monotone"
                        dataKey={cv}
                        stroke={colors[i % colors.length]}
                        strokeWidth={1.5}
                        name={cv.slice(-6)}
                        dot={false}
                        connectNulls={false}
                      />
                    );
                  })}
                </LineChart>
              </ResponsiveContainer>
            </>
          )}
        </ChartCard>
      )}

      {/* ─── 行程列表抽屉（双击突变点弹出） ─── */}
      <Sheet open={tripSheetOpen} onOpenChange={setTripSheetOpen}>
        <SheetContent className="w-96">
          <SheetHeader>
            <SheetTitle>行程列表 — {tripList[0]?.startTime?.slice(0, 10) || ''}</SheetTitle>
          </SheetHeader>
          <div className="mt-4 space-y-3">
            <p className="text-xs text-gray-500">双击突变点所在日期的行程列表，点击行程可跳转详情</p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-xs">起止时间</TableHead>
                  <TableHead className="text-xs">里程</TableHead>
                  <TableHead className="text-xs">能耗</TableHead>
                  <TableHead className="text-xs">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tripList.map(trip => (
                  <TableRow key={trip.id}>
                    <TableCell className="text-xs">
                      {trip.startTime} ~ {trip.endTime.slice(-5)}
                    </TableCell>
                    <TableCell className="text-xs">{trip.mileage} km</TableCell>
                    <TableCell className="text-xs">{trip.energy} kWh</TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost" className="h-6 px-1 text-xs">
                        跳转
                        <ChevronRight className="w-3 h-3 ml-0.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
