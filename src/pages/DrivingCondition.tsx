import TimeFilter from '@/components/TimeFilter';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import ChartCard from '@/components/ChartCard';
import PageSkeleton from '@/components/PageSkeleton';
import { roadTypes, loadStates, randomBetween } from '@/data/mock';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function DrivingCondition() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const conditionData = roadTypes.map(r => ({
    name: r,
    空载: randomBetween(10, 18),
    半载: randomBetween(14, 22),
    满载: randomBetween(18, 30),
  }));

  const trips = Array.from({ length: 8 }, (_, i) => ({
    id: i,
    startTime: `2024-01-${String(i + 10).padStart(2, '0')} 08:00`,
    endTime: `2024-01-${String(i + 10).padStart(2, '0')} 09:30`,
    roadType: roadTypes[i % roadTypes.length],
    roadConfidence: Math.floor(randomBetween(85, 99)),
    loadState: loadStates[i % loadStates.length],
    loadConfidence: Math.floor(randomBetween(80, 98)),
  }));

  return (
    <div className="space-y-4">
      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">VIN</label>
            <Input placeholder="支持模糊搜索" className="w-48" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">时间范围</label>
            <TimeFilter onQuery={(_q, _s, _e) => { setLoading(true); setTimeout(() => setLoading(false), 600); }} />
          </div>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">查询</Button>
        </CardContent>
      </Card>

      {loading ? <PageSkeleton /> : (
        <>
          <ChartCard title="工况识别结果">
            <div className="overflow-auto max-h-64">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>起止时间</TableHead>
                    <TableHead>道路类型</TableHead>
                    <TableHead>置信度</TableHead>
                    <TableHead>载重状态</TableHead>
                    <TableHead>置信度</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trips.map(t => (
                    <TableRow key={t.id}>
                      <TableCell className="text-xs">{t.startTime} ~ {t.endTime}</TableCell>
                      <TableCell><Badge variant="outline">{t.roadType}</Badge></TableCell>
                      <TableCell>{t.roadConfidence}%</TableCell>
                      <TableCell><Badge variant="outline">{t.loadState}</Badge></TableCell>
                      <TableCell>{t.loadConfidence}%</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </ChartCard>

          <ChartCard title="分道路类型单位里程能耗对比">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={conditionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="空载" fill="#3b82f6" />
                <Bar dataKey="半载" fill="#f59e0b" />
                <Bar dataKey="满载" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </>
      )}
    </div>
  );
}
