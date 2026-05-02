import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import TimeFilter from '@/components/TimeFilter';
import StatCard from '@/components/StatCard';
import ChartCard from '@/components/ChartCard';
import {
  LayoutEditorProvider,
  EditableField,
  FullEditToolbar,
  type FieldDef,
} from '@/components/PageLayoutEditor';
import {
  mockVehicles,
  seriesList,
  seriesBaseEnergy,
  randomBetween,
} from '@/data/mock';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { ChevronRight, ChevronDown, Loader2 } from 'lucide-react';

/** Dashboard 字段池 */
const dashboardFieldPool: FieldDef[] = [
  { id: 'stat_avg_energy', label: '全品牌平均能耗', category: '核心指标' },
  { id: 'stat_high_series', label: '最高能耗车系', category: '核心指标' },
  { id: 'stat_low_series', label: '最低能耗车系', category: '核心指标' },
  { id: 'stat_online', label: '在线车辆数', category: '核心指标' },
  { id: 'top10_ranking', label: 'TOP10车系能耗排行', category: '排行' },
  { id: 'energy_distribution', label: '车系能耗水平分布图', category: '图表' },
  { id: 'energy_detail_list', label: '车系能耗明细列表', category: '列表' },
];

// 生成车系能耗分布数据
function generateSeriesDistribution() {
  return seriesList.map(name => ({
    name: name.length > 8 ? name.slice(0, 8) + '...' : name,
    fullName: name,
    energy: Math.round((seriesBaseEnergy[name] + randomBetween(-8, 8)) * 100) / 100,
  }));
}

export default function Dashboard() {
  return (
    <LayoutEditorProvider pageId="dashboard" fieldPool={dashboardFieldPool}>
      <DashboardContent />
    </LayoutEditorProvider>
  );
}

function DashboardContent() {
  const [loading, setLoading] = useState(true);
  const [selectedSeries, setSelectedSeries] = useState<string[]>([...seriesList]);
  const [powerType, setPowerType] = useState('全部');
  const [queryLoading, setQueryLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  const avgEnergy = randomBetween(85, 95);
  const onlineCount = mockVehicles.filter(v => v.online).length;
  const sortedByEnergy = [...seriesList].sort(
    (a, b) => seriesBaseEnergy[b] - seriesBaseEnergy[a]
  );
  const highSeries = sortedByEnergy[0];
  const lowSeries = sortedByEnergy[sortedByEnergy.length - 1];
  const seriesDistribution = generateSeriesDistribution();

  const allSelected = selectedSeries.length === seriesList.length;

  const toggleAll = () => {
    if (allSelected) {
      setSelectedSeries([]);
    } else {
      setSelectedSeries([...seriesList]);
    }
  };

  const toggleOne = (s: string) => {
    setSelectedSeries(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    );
  };

  const triggerLabel = allSelected
    ? '全部'
    : selectedSeries.length === 0
      ? '未选择'
      : `已选 ${selectedSeries.length} 个`;

  const handleQuery = () => {
    setQueryLoading(true);
    setTimeout(() => {
      setQueryLoading(false);
    }, 1500);
  };

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">车系</label>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-44 justify-between text-sm font-normal"
                >
                  {triggerLabel}
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-2" align="start">
                <div className="space-y-1 max-h-72 overflow-y-auto">
                  {/* 全部 */}
                  <label className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-gray-50 cursor-pointer">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={toggleAll}
                    />
                    <span className="text-sm font-medium">全部</span>
                  </label>
                  <div className="border-t border-gray-100 my-1" />
                  {/* 12个车系 */}
                  {seriesList.map(s => (
                    <label
                      key={s}
                      className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-gray-50 cursor-pointer"
                    >
                      <Checkbox
                        checked={selectedSeries.includes(s)}
                        onCheckedChange={() => toggleOne(s)}
                      />
                      <span className="text-sm text-gray-700">{s}</span>
                    </label>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">动力类型</label>
            <select
              value={powerType}
              onChange={e => setPowerType(e.target.value)}
              className="h-9 w-40 rounded-md border border-gray-300 bg-white px-3 py-1 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="全部">全部</option>
              <option value="纯电车">纯电车</option>
              <option value="增程车">增程车</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">时间范围</label>
            <TimeFilter onQuery={(_q, _s, _e) => handleQuery()} />
          </div>
          <Button
            size="sm"
            className="bg-blue-600 hover:bg-blue-700"
            onClick={handleQuery}
            disabled={queryLoading}
          >
            {queryLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                加载中...
              </>
            ) : (
              '查询'
            )}
          </Button>
        </CardContent>
      </Card>

      {/* 编辑工具栏 */}
      <FullEditToolbar pageId="dashboard" />

      {/* Core Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <EditableField fieldId="stat_avg_energy">
          <StatCard
            title="全品牌平均能耗"
            value={avgEnergy}
            unit="kWh/100km"
            change={randomBetween(-5, 5)}
            loading={loading}
          />
        </EditableField>
        <EditableField fieldId="stat_high_series">
          <StatCard
            title="最高能耗车系"
            value={`${highSeries} ${seriesBaseEnergy[highSeries]}`}
            unit="kWh/100km"
            loading={loading}
          />
        </EditableField>
        <EditableField fieldId="stat_low_series">
          <StatCard
            title="最低能耗车系"
            value={`${lowSeries} ${seriesBaseEnergy[lowSeries]}`}
            unit="kWh/100km"
            loading={loading}
          />
        </EditableField>
        <EditableField fieldId="stat_online">
          <StatCard
            title="在线车辆数"
            value={onlineCount}
            unit="辆"
            loading={loading}
          />
        </EditableField>
      </div>

      {/* TOP10 主力车系能耗排行 — 去掉销售趋势 */}
      <EditableField fieldId="top10_ranking">
      <ChartCard title="TOP10主力车系能耗排行" loading={loading}>
        <div className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>车系名称</TableHead>
                <TableHead>平均能耗(kWh/100km)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {seriesList.slice(0, 10).map((s) => (
                <TableRow
                  key={s}
                  className="cursor-pointer hover:bg-blue-50"
                >
                  <TableCell className="font-medium">{s}</TableCell>
                  <TableCell>
                    {(
                      seriesBaseEnergy[s] + randomBetween(-5, 5)
                    ).toFixed(1)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </ChartCard>
      </EditableField>

      {/* 车系能耗水平分布 */}
      <EditableField fieldId="energy_distribution">
      <ChartCard title="车系能耗水平分布" loading={loading}>
        <ResponsiveContainer width="100%" height={360}>
          <BarChart
            data={seriesDistribution}
            layout="vertical"
            margin={{ left: 20, right: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" unit=" kWh/100km" />
            <YAxis
              dataKey="name"
              type="category"
              tick={{ fontSize: 11 }}
              width={110}
            />
            <Tooltip
              formatter={(value: number) => [`${value} kWh/100km`, '平均能耗']}
              labelFormatter={(label) => {
                const item = seriesDistribution.find((d) => d.name === label);
                return item?.fullName || label;
              }}
            />
            <Bar
              dataKey="energy"
              fill="#3b82f6"
              radius={[0, 4, 4, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
      </EditableField>

      {/* 车系能耗明细列表 */}
      <EditableField fieldId="energy_detail_list">
      <ChartCard title="车系能耗明细列表" loading={loading}>
        <div className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>车系</TableHead>
                <TableHead>平均能耗</TableHead>
                <TableHead>最高能耗</TableHead>
                <TableHead>最低能耗</TableHead>
                <TableHead>异常事件数</TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {seriesList.map((s) => (
                <TableRow key={s}>
                  <TableCell className="font-medium">{s}</TableCell>
                  <TableCell>{seriesBaseEnergy[s]} kWh/100km</TableCell>
                  <TableCell>
                    {(seriesBaseEnergy[s] * 1.2).toFixed(0)}
                  </TableCell>
                  <TableCell>
                    {(seriesBaseEnergy[s] * 0.7).toFixed(0)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="destructive" className="cursor-pointer">
                      {Math.floor(randomBetween(0, 10))}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      查看详情
                      <ChevronRight className="w-3 h-3 ml-1" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </ChartCard>
      </EditableField>
    </div>
  );
}
