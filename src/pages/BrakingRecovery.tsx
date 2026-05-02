import TimeFilter from '@/components/TimeFilter';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import SeriesMultiSelect from '@/components/SeriesMultiSelect';
import StatCard from '@/components/StatCard';
import ChartCard from '@/components/ChartCard';
import { seriesList, generateTrendData, randomBetween } from '@/data/mock';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { AlertTriangle } from 'lucide-react';

export default function BrakingRecovery() {
  const [loading, setLoading] = useState(true);
  const [selectedSeries, setSelectedSeries] = useState<string[]>([...seriesList]);
  const conditions = ['城市', '高速', '山路'];
  const recoveryRate = randomBetween(55, 75);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const trendData = generateTrendData(30, recoveryRate);
  const barData = conditions.map(c => ({
    name: c,
    braking: randomBetween(20, 50),
    recovery: randomBetween(10, 35),
  }));

  return (
    <div className="space-y-4">
      {recoveryRate < 60 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-center gap-2 text-amber-800 text-sm">
          <AlertTriangle className="w-4 h-4" />
          <span>回收贡献率低于60%，建议检查能量回收系统。</span>
          <Button size="sm" variant="outline" className="ml-auto h-7">创建检查任务</Button>
        </div>
      )}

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
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">查询</Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="制动总能量" value={randomBetween(500, 800).toFixed(0)} unit="kWh" loading={loading} />
        <StatCard title="回收总能量" value={randomBetween(200, 500).toFixed(0)} unit="kWh" loading={loading} />
        <StatCard title="回收贡献率" value={recoveryRate.toFixed(1)} unit="%" change={randomBetween(-5, 5)} loading={loading} />
        <StatCard title="能量回收效率" value={randomBetween(70, 90).toFixed(1)} unit="%" loading={loading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="回收贡献率变化趋势" loading={loading}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="制动能量与回收能量对比" loading={loading}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="braking" name="制动能量" fill="#ef4444" />
              <Bar dataKey="recovery" name="回收能量" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
