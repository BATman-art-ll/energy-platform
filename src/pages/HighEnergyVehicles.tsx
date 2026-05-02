import TimeFilter from '@/components/TimeFilter';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import SeriesMultiSelect from '@/components/SeriesMultiSelect';
import ChartCard from '@/components/ChartCard';
import PageSkeleton from '@/components/PageSkeleton';
import { seriesList, regions, mockVehicles, modelBaseEnergy } from '@/data/mock';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function HighEnergyVehicles() {
  const [loading, setLoading] = useState(true);
  const [selectedSeries, setSelectedSeries] = useState<string[]>([...seriesList]);
  const [region, setRegion] = useState('华东');
  const threshold = 15;
  const [configOpen, setConfigOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const baseEnergy = modelBaseEnergy[selectedSeries[0] || '云凤凰'];
  const list = mockVehicles
    .filter(v => selectedSeries.includes(v.model))
    .map(v => {
      const deviation = ((v.avgEnergy - baseEnergy) / baseEnergy * 100);
      return { ...v, deviation: deviation.toFixed(1), exceeded: deviation > threshold };
    })
    .sort((a, b) => b.avgEnergy - a.avgEnergy);
  const exceededCount = list.filter(l => l.exceeded).length;

  return (
    <div className="space-y-4">
      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">VIN（可选）</label>
            <Input placeholder="查询单辆" className="w-40" />
          </div>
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
            <Select value={region} onValueChange={setRegion}>
              <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
              <SelectContent>
                {regions.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">查询</Button>
          <Dialog open={configOpen} onOpenChange={setConfigOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">规则配置</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>高能耗识别规则配置</DialogTitle></DialogHeader>
              <div className="space-y-3 pt-2">
                {seriesList.map(m => (
                  <div key={m} className="flex items-center gap-2">
                    <span className="text-sm w-20">{m}标准能耗</span>
                    <Input defaultValue={modelBaseEnergy[m]} className="w-24" />
                    <span className="text-xs text-gray-500">kWh/100km</span>
                  </div>
                ))}
                <div className="flex items-center gap-2">
                  <span className="text-sm w-20">偏差阈值</span>
                  <Input defaultValue={threshold} className="w-24" />
                  <span className="text-xs text-gray-500">%</span>
                </div>
                <Button size="sm" className="w-full" onClick={() => setConfigOpen(false)}>保存</Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      <div className="text-sm text-gray-600 font-medium">超限车辆数：<span className="text-red-600">{exceededCount}</span> 辆</div>

      {loading ? <PageSkeleton /> : (
        <ChartCard title="能耗动态排名榜单">
          <div className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>排名</TableHead>
                  <TableHead>VIN</TableHead>
                  <TableHead>平均能耗</TableHead>
                  <TableHead>标准能耗</TableHead>
                  <TableHead>偏差百分比</TableHead>
                  <TableHead>超限状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.slice(0, 15).map((v, i) => (
                  <TableRow key={v.vin} className={v.exceeded ? 'bg-red-50' : ''}>
                    <TableCell>{i + 1}</TableCell>
                    <TableCell className="font-mono text-xs">{v.vin}</TableCell>
                    <TableCell>{v.avgEnergy.toFixed(1)}</TableCell>
                    <TableCell>{baseEnergy}</TableCell>
                    <TableCell className={v.exceeded ? 'text-red-600 font-semibold' : ''}>{v.deviation}%</TableCell>
                    <TableCell>{v.exceeded ? <Badge variant="destructive">是</Badge> : '否'}</TableCell>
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
