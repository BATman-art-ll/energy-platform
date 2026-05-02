import TimeFilter from '@/components/TimeFilter';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import SeriesMultiSelect from '@/components/SeriesMultiSelect';
import ChartCard from '@/components/ChartCard';
import PageSkeleton from '@/components/PageSkeleton';
import EmptyState from '@/components/EmptyState';
import { seriesList, generateDateRange, randomBetween } from '@/data/mock';

export default function DischargeAnalysis() {
  const [loading, setLoading] = useState(true);
  const [selectedSeries, setSelectedSeries] = useState<string[]>([...seriesList]);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const dates = generateDateRange(15);
  const records = dates.map((date, i) => {
    const staticEnergy = randomBetween(0.2, 0.8);
    return {
      date,
      vin: `VIN${String(i + 1).padStart(6, '0')}`,
      plate: `京A${String(Math.floor(randomBetween(10000, 99999)))}`,
      mileage: randomBetween(50, 300).toFixed(1),
      totalEnergy: randomBetween(10, 60).toFixed(1),
      staticEnergy: staticEnergy.toFixed(2),
      staticPercent: ((staticEnergy / randomBetween(10, 60)) * 100).toFixed(1),
      tboxEnergy: randomBetween(0.1, 0.5).toFixed(2),
      otherEnergy: randomBetween(0.1, 0.4).toFixed(2),
      abnormal: staticEnergy > 0.5,
    };
  });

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
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">查询</Button>
        </CardContent>
      </Card>

      {loading ? <PageSkeleton /> : records.length === 0 ? <EmptyState /> : (
        <ChartCard title="放电分析列表">
          <div className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>日期</TableHead>
                  <TableHead>VIN</TableHead>
                  <TableHead>车牌号</TableHead>
                  <TableHead>总行驶里程(km)</TableHead>
                  <TableHead>总耗电量(kWh)</TableHead>
                  <TableHead>静态能耗(kWh)</TableHead>
                  <TableHead>静态占比(%)</TableHead>
                  <TableHead>T-BOX耗电</TableHead>
                  <TableHead>其他常电</TableHead>
                  <TableHead>异常标记</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map(r => (
                  <TableRow key={r.vin} className={r.abnormal ? 'bg-red-50' : ''}>
                    <TableCell>{r.date}</TableCell>
                    <TableCell className="font-mono text-xs">{r.vin}</TableCell>
                    <TableCell>{r.plate}</TableCell>
                    <TableCell>{r.mileage}</TableCell>
                    <TableCell>{r.totalEnergy}</TableCell>
                    <TableCell>{r.staticEnergy}</TableCell>
                    <TableCell>{r.staticPercent}%</TableCell>
                    <TableCell>{r.tboxEnergy}</TableCell>
                    <TableCell>{r.otherEnergy}</TableCell>
                    <TableCell>{r.abnormal ? <Badge variant="destructive">异常</Badge> : '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </ChartCard>
      )}
    </div>
  );
}
