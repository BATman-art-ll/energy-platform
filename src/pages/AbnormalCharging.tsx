import TimeFilter from '@/components/TimeFilter';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import SeriesMultiSelect from '@/components/SeriesMultiSelect';
import ChartCard from '@/components/ChartCard';
import PageSkeleton from '@/components/PageSkeleton';
import EmptyState from '@/components/EmptyState';
import { seriesList, randomBetween } from '@/data/mock';

export default function AbnormalCharging() {
  const [loading, setLoading] = useState(true);
  const [selectedSeries, setSelectedSeries] = useState<string[]>([...seriesList]);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const records = Array.from({ length: 12 }, (_, i) => ({
    id: `ac-${i}`,
    time: `2024-01-${String(i + 5).padStart(2, '0')} ${String(Math.floor(randomBetween(0, 23))).padStart(2, '0')}:00`,
    location: `充电站${Math.floor(randomBetween(1, 20))}`,
    type: Math.random() > 0.5 ? '快充' : '慢充',
    vin: `VIN${String(Math.floor(randomBetween(1, 100))).padStart(6, '0')}`,
    reason: Math.random() > 0.5 ? '深夜23:00-05:00充电' : '单日充电超过5次',
    outsideFence: Math.random() > 0.6,
  }));

  const toggleRow = (id: string) => {
    setSelectedRows(prev => prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]);
  };

  return (
    <div className="space-y-4">
      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">时间范围</label>
            <TimeFilter onQuery={(_q, _s, _e) => { setLoading(true); setTimeout(() => setLoading(false), 600); }} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">车系</label>
            <SeriesMultiSelect value={selectedSeries} onChange={setSelectedSeries} />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">区域</label>
            <Select defaultValue="all">
              <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="all">全部</SelectItem></SelectContent>
            </Select>
          </div>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">查询</Button>
        </CardContent>
      </Card>

      {loading ? <PageSkeleton /> : (
        <>
          <ChartCard title="非授权充电地点地图">
            <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-sm">
              地图占位（显示地理围栏与异常充电气泡）
            </div>
          </ChartCard>

          <ChartCard title="非常规充电时间识别列表">
            {records.length === 0 ? <EmptyState message="暂无异常充电事件" /> : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">已勾选 {selectedRows.length} 项</span>
                  <Button size="sm" variant="destructive" disabled={selectedRows.length === 0}>生成告警</Button>
                </div>
                <div className="overflow-auto max-h-80">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-8"><Checkbox checked={selectedRows.length === records.length} onCheckedChange={() => setSelectedRows(selectedRows.length === records.length ? [] : records.map(r => r.id))} /></TableHead>
                        <TableHead>时间</TableHead>
                        <TableHead>地点</TableHead>
                        <TableHead>充电类型</TableHead>
                        <TableHead>VIN</TableHead>
                        <TableHead>异常原因</TableHead>
                        <TableHead>围栏外</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {records.map(r => (
                        <TableRow key={r.id}>
                          <TableCell><Checkbox checked={selectedRows.includes(r.id)} onCheckedChange={() => toggleRow(r.id)} /></TableCell>
                          <TableCell className="text-xs">{r.time}</TableCell>
                          <TableCell>{r.location}</TableCell>
                          <TableCell>{r.type}</TableCell>
                          <TableCell className="font-mono text-xs">{r.vin}</TableCell>
                          <TableCell className="text-xs text-red-600">{r.reason}</TableCell>
                          <TableCell>{r.outsideFence ? '是' : '否'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
          </ChartCard>
        </>
      )}
    </div>
  );
}
