import TimeFilter from '@/components/TimeFilter';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import SeriesMultiSelect from '@/components/SeriesMultiSelect';
import StatCard from '@/components/StatCard';
import ChartCard from '@/components/ChartCard';
import { seriesList, mockChargingRecords } from '@/data/mock';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function ChargingAnalysis() {
  const [loading, setLoading] = useState(true);
  const [chargeType, setChargeType] = useState('全部');
  const [selectedSeries, setSelectedSeries] = useState<string[]>([...seriesList]);
  const [socFilter, setSocFilter] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const total = mockChargingRecords.length;
  const fastCount = mockChargingRecords.filter(r => r.type === '快充').length;
  const slowCount = total - fastCount;
  const totalHours = Math.round(mockChargingRecords.reduce((s, r) => s + r.duration, 0) / 60);
  const totalKwh = mockChargingRecords.reduce((s, r) => s + r.amount, 0);

  const pieData = [
    { name: '0-20%', value: mockChargingRecords.filter(r => r.preSoc < 20).length },
    { name: '20-40%', value: mockChargingRecords.filter(r => r.preSoc >= 20 && r.preSoc < 40).length },
    { name: '40-60%', value: mockChargingRecords.filter(r => r.preSoc >= 40 && r.preSoc < 60).length },
    { name: '60-80%', value: mockChargingRecords.filter(r => r.preSoc >= 60 && r.preSoc < 80).length },
    { name: '80-100%', value: mockChargingRecords.filter(r => r.preSoc >= 80).length },
  ];
  const COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#6b7280'];

  const filteredRecords = mockChargingRecords.filter(r => {
    const tOk = chargeType === '全部' ? true : r.type === chargeType;
    const sOk = !socFilter ? true : (
      socFilter === '0-20%' ? r.preSoc < 20 :
      socFilter === '20-40%' ? r.preSoc >= 20 && r.preSoc < 40 :
      socFilter === '40-60%' ? r.preSoc >= 40 && r.preSoc < 60 :
      socFilter === '60-80%' ? r.preSoc >= 60 && r.preSoc < 80 :
      r.preSoc >= 80
    );
    return tOk && sOk;
  }).slice(0, 20);

  return (
    <div className="space-y-4">
      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">车系</label>
            <SeriesMultiSelect value={selectedSeries} onChange={setSelectedSeries} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">VIN（可选）</label>
            <Input placeholder="输入VIN" className="w-40" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">时间范围</label>
            <TimeFilter onQuery={(_q, _s, _e) => { setLoading(true); setTimeout(() => setLoading(false), 600); }} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">充电类型</label>
            <Select value={chargeType} onValueChange={setChargeType}>
              <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="全部">全部</SelectItem>
                <SelectItem value="快充">快充</SelectItem>
                <SelectItem value="慢充">慢充</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">查询</Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard title="充电总次数" value={total} unit="次" loading={loading} />
        <StatCard title="快充次数" value={fastCount} unit={`次 (${(fastCount/total*100).toFixed(0)}%)`} loading={loading} />
        <StatCard title="慢充次数" value={slowCount} unit={`次 (${(slowCount/total*100).toFixed(0)}%)`} loading={loading} />
        <StatCard title="充电总时长" value={totalHours} unit="小时" loading={loading} />
        <StatCard title="充电总电量" value={totalKwh.toFixed(0)} unit="kWh" loading={loading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="充电起始SOC区间偏好分析" loading={loading}>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label>
                {pieData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          {socFilter && <div className="text-xs text-blue-600 mt-1">当前筛选: {socFilter} <Button size="sm" variant="ghost" className="h-5 px-1" onClick={() => setSocFilter(null)}>清除</Button></div>}
        </ChartCard>

        <ChartCard title="充电记录明细" loading={loading}>
          <div className="overflow-auto max-h-80">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>开始时间</TableHead>
                  <TableHead>地点</TableHead>
                  <TableHead>SOC</TableHead>
                  <TableHead>充电量</TableHead>
                  <TableHead>类型</TableHead>
                  <TableHead>VIN</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map(r => (
                  <TableRow key={r.id}>
                    <TableCell className="text-xs">{r.startTime}</TableCell>
                    <TableCell className="text-xs">{r.location}</TableCell>
                    <TableCell>{r.preSoc}%→{r.postSoc}%</TableCell>
                    <TableCell>{r.amount}kWh</TableCell>
                    <TableCell>{r.type}</TableCell>
                    <TableCell className="font-mono text-xs">{r.vin}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
