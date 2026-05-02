import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import SeriesMultiSelect from '@/components/SeriesMultiSelect';
import TimeFilter from '@/components/TimeFilter';
import StatCard from '@/components/StatCard';
import ChartCard from '@/components/ChartCard';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import {
  seriesList, seriesBaseEnergy, mockVehicles, generateTrendData, randomBetween,
} from '@/data/mock';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, LineChart, Line, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { GitCompareArrows, X } from 'lucide-react';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function ModelComparison() {
  const [loading, setLoading] = useState(true);
  const [selectedSeries, setSelectedSeries] = useState<string[]>([...seriesList]);
  const [powerType, setPowerType] = useState('全部');

  // 车系对比
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareSeries, setCompareSeries] = useState<string[]>(['电凤凰充电版', '电麒麟充电版', '云凤凰']);
  const [showComparison, setShowComparison] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const primarySeries = selectedSeries[0] || '云凤凰';
  const baseEnergy = seriesBaseEnergy[primarySeries] ?? 75;
  const trendData = generateTrendData(30, baseEnergy);
  const vehicleList = mockVehicles.filter(v => selectedSeries.includes(v.model)).slice(0, 10);

  // ─── 对比数据 ───
  const toggleCompareSeries = (s: string) => {
    setCompareSeries(prev => {
      if (prev.includes(s)) return prev.filter(x => x !== s);
      if (prev.length >= 3) return prev;
      return [...prev, s];
    });
  };

  // 对比柱状图数据
  const comparisonBarData = compareSeries.map(s => ({
    name: s.length > 6 ? s.slice(0, 6) + '..' : s,
    fullName: s,
    平均能耗: seriesBaseEnergy[s] ?? 0,
    最低能耗: Math.round(((seriesBaseEnergy[s] ?? 0) * 0.7) * 10) / 10,
    最高能耗: Math.round(((seriesBaseEnergy[s] ?? 0) * 1.2) * 10) / 10,
  }));

  // 趋势对比数据
  const comparisonTrendData = (() => {
    const dates = generateTrendData(30, baseEnergy).map(d => d.date);
    return dates.map((date, idx) => {
      const point: Record<string, any> = { date };
      compareSeries.forEach((s) => {
        const base = seriesBaseEnergy[s] ?? 75;
        point[s.length > 6 ? s.slice(0, 6) + '..' : s] =
          Math.round((base + Math.sin(idx / 5) * 5 + randomBetween(-3, 3)) * 10) / 10;
      });
      return point;
    });
  })();

  // 雷达图数据
  const radarMetrics = [
    { metric: '平均能耗', fullMark: 150 },
    { metric: '驱动电耗', fullMark: 120 },
    { metric: '回收率', fullMark: 100 },
    { metric: '空调电耗', fullMark: 50 },
    { metric: '加速性能', fullMark: 100 },
    { metric: '续航达成', fullMark: 100 },
  ];
  const radarData = radarMetrics.map(r => {
    const point: Record<string, any> = { metric: r.metric };
    compareSeries.forEach(s => {
      const base = seriesBaseEnergy[s] ?? 75;
      const ratio = 1 - (base - 60) / 100;
      point[s.length > 6 ? s.slice(0, 6) + '..' : s] = Math.round(r.fullMark * ratio * randomBetween(0.85, 1.15));
    });
    return point;
  });

  return (
    <div className="space-y-4">
      {/* ─── 筛选区 ─── */}
      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">车系</label>
            <SeriesMultiSelect value={selectedSeries} onChange={setSelectedSeries} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">动力类型</label>
            <Select value={powerType} onValueChange={setPowerType}>
              <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="全部">全部</SelectItem>
                <SelectItem value="纯电">纯电</SelectItem>
                <SelectItem value="增程">增程</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">时间范围</label>
            <TimeFilter onQuery={(_q, _s, _e) => { setLoading(true); setTimeout(() => setLoading(false), 1500); }} />
          </div>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">查询</Button>

          {/* 车系对比按钮 */}
          <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-50">
                <GitCompareArrows className="w-4 h-4 mr-1" />
                车系对比
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>选择对比车系（最多3种）</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 pt-2">
                <div className="text-xs text-gray-500">
                  已选择 {compareSeries.length}/3
                </div>
                <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto">
                  {seriesList.map(s => {
                    const checked = compareSeries.includes(s);
                    const disabled = !checked && compareSeries.length >= 3;
                    return (
                      <label
                        key={s}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors ${
                          checked
                            ? 'border-blue-300 bg-blue-50'
                            : disabled
                              ? 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed'
                              : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <Checkbox
                          checked={checked}
                          disabled={disabled}
                          onCheckedChange={() => toggleCompareSeries(s)}
                        />
                        <span className="text-sm">{s}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  {compareSeries.map(s => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs"
                    >
                      {s}
                      <button onClick={() => toggleCompareSeries(s)} className="hover:text-red-500">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <Button
                  size="sm"
                  className="w-full"
                  disabled={compareSeries.length < 2}
                  onClick={() => { setShowComparison(true); setCompareOpen(false); }}
                >
                  开始对比
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* ─── 核心指标 ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="车系平均能耗" value={baseEnergy} unit="kWh/100km" change={randomBetween(-5, 5)} loading={loading} />
        <StatCard title="最高单车能耗" value={`${(baseEnergy * 1.3).toFixed(0)}`} unit="kWh/100km" loading={loading} />
        <StatCard title="最低单车能耗" value={`${(baseEnergy * 0.7).toFixed(0)}`} unit="kWh/100km" loading={loading} />
        <StatCard title="在线车辆数" value={vehicleList.length} unit="辆" loading={loading} />
      </div>

      {/* ─── 车系对比区块 ─── */}
      {showComparison && compareSeries.length >= 2 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GitCompareArrows className="w-5 h-5 text-blue-600" />
              <h2 className="text-base font-semibold">车系对比：{compareSeries.join(' vs ')}</h2>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setShowComparison(false)}>关闭对比</Button>
          </div>

          {/* 对比表格 */}
          <Card className="border-gray-200 shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-32">对比项</TableHead>
                    {compareSeries.map(s => (
                      <TableHead key={s}>{s}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">平均能耗</TableCell>
                    {compareSeries.map(s => (
                      <TableCell key={s}>{seriesBaseEnergy[s]} kWh/100km</TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">最低能耗</TableCell>
                    {compareSeries.map(s => (
                      <TableCell key={s}>{(seriesBaseEnergy[s] * 0.7).toFixed(0)} kWh/100km</TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">最高能耗</TableCell>
                    {compareSeries.map(s => (
                      <TableCell key={s}>{(seriesBaseEnergy[s] * 1.2).toFixed(0)} kWh/100km</TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">在线车辆</TableCell>
                    {compareSeries.map(s => (
                      <TableCell key={s}>{Math.floor(randomBetween(50, 200))} 辆</TableCell>
                    ))}
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">异常事件</TableCell>
                    {compareSeries.map(s => (
                      <TableCell key={s}>
                        <Badge variant="outline">{Math.floor(randomBetween(0, 8))} 起</Badge>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* 对比图表网格 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 能耗柱状图对比 */}
            <ChartCard title="能耗对比" onExport={() => {}}>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={comparisonBarData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="平均能耗" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="最低能耗" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="最高能耗" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* 雷达图 */}
            <ChartCard title="综合性能雷达图" onExport={() => {}}>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
                  <PolarGrid />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11 }} />
                  <PolarRadiusAxis />
                  {compareSeries.map((s, i) => (
                    <Radar
                      key={s}
                      name={s.length > 6 ? s.slice(0, 6) + '..' : s}
                      dataKey={s.length > 6 ? s.slice(0, 6) + '..' : s}
                      stroke={COLORS[i]}
                      fill={COLORS[i]}
                      fillOpacity={0.15}
                      strokeWidth={2}
                    />
                  ))}
                  <Legend />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* 趋势折线对比 */}
            <ChartCard title="能耗趋势对比" onExport={() => {}} className="lg:col-span-2">
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={comparisonTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {compareSeries.map((s, i) => (
                    <Line
                      key={s}
                      type="monotone"
                      dataKey={s.length > 6 ? s.slice(0, 6) + '..' : s}
                      stroke={COLORS[i]}
                      strokeWidth={2}
                      dot={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>
      )}

      {/* ─── 单车能耗趋势 ─── */}
      <ChartCard title="车系能耗趋势" loading={loading}>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
            <YAxis domain={['auto', 'auto']} />
            <Tooltip />
            <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* ─── 各个车系的能耗排行 ─── */}
      <ChartCard title="各个车系的能耗排行" loading={loading} onExport={() => {}}>
        <div className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">排名</TableHead>
                <TableHead>车系名称</TableHead>
                <TableHead>平均能耗(kWh/100km)</TableHead>
                <TableHead>最低能耗(kWh/100km)</TableHead>
                <TableHead>最高能耗(kWh/100km)</TableHead>
                <TableHead>在线车辆数</TableHead>
                <TableHead>异常事件</TableHead>
                <TableHead>趋势</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...seriesList]
                .map(s => ({
                  name: s,
                  avg: seriesBaseEnergy[s] ?? 0,
                  min: Math.round(((seriesBaseEnergy[s] ?? 0) * 0.7) * 10) / 10,
                  max: Math.round(((seriesBaseEnergy[s] ?? 0) * 1.2) * 10) / 10,
                  online: Math.floor(randomBetween(30, 180)),
                  abnormal: Math.floor(randomBetween(0, 10)),
                  trend: randomBetween(-8, 8),
                }))
                .sort((a, b) => a.avg - b.avg)
                .map((item, idx) => (
                  <TableRow key={item.name} className={idx < 3 ? 'bg-green-50' : ''}>
                    <TableCell>
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                        idx === 0 ? 'bg-yellow-100 text-yellow-700' :
                        idx === 1 ? 'bg-gray-200 text-gray-700' :
                        idx === 2 ? 'bg-orange-100 text-orange-700' :
                        'text-gray-500'
                      }`}>{idx + 1}</span>
                    </TableCell>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="font-semibold text-blue-700">{item.avg}</TableCell>
                    <TableCell className="text-green-600">{item.min}</TableCell>
                    <TableCell className="text-red-500">{item.max}</TableCell>
                    <TableCell>{item.online} 辆</TableCell>
                    <TableCell>{item.abnormal > 0 ? (
                      <span className="text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded-full">{item.abnormal} 起</span>
                    ) : '-'}</TableCell>
                    <TableCell>
                      <span className={item.trend > 0 ? 'text-red-500' : item.trend < 0 ? 'text-green-500' : 'text-gray-400'}>
                        {item.trend > 0 ? '↑' : item.trend < 0 ? '↓' : '→'} {Math.abs(item.trend).toFixed(1)}%
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              }
            </TableBody>
          </Table>
        </div>
      </ChartCard>

    </div>
  );
}
