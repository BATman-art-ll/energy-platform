import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import ChartCard from '@/components/ChartCard';
import PageSkeleton from '@/components/PageSkeleton';
import EmptyState from '@/components/EmptyState';
import { mockAbnormalReports } from '@/data/mock';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AbnormalReports() {
  const [loading, setLoading] = useState(true);
  const [vinFilter, setVinFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('全部');
  const [statusFilter, setStatusFilter] = useState('全部');

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const todayMutations = mockAbnormalReports.filter(r => r.time.startsWith(new Date().toISOString().slice(0, 10))).length;

  const filtered = mockAbnormalReports.filter(r => {
    const vOk = !vinFilter || r.vin.includes(vinFilter);
    const tOk = typeFilter === '全部' || r.type === typeFilter;
    const sOk = statusFilter === '全部' || r.status === statusFilter;
    return vOk && tOk && sOk;
  });

  const detailData = [
    { date: '周一', before: 15.2, after: 18.5 },
    { date: '周二', before: 15.0, after: 19.2 },
    { date: '周三', before: 14.8, after: 20.1 },
    { date: '周四', before: 15.1, after: 21.3 },
    { date: '周五', before: 14.9, after: 22.0 },
  ];

  return (
    <div className="space-y-4">
      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="text-sm font-medium">
            今日监测到能耗突变车辆：<button className="text-blue-600 hover:underline" onClick={() => setTypeFilter('能耗突变')}>{todayMutations}</button> 辆
          </div>
        </CardContent>
      </Card>

      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">VIN</label>
            <Input value={vinFilter} onChange={e => setVinFilter(e.target.value)} className="w-40" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">异常类型</label>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="全部">全部</SelectItem>
                <SelectItem value="能耗突变">能耗突变</SelectItem>
                <SelectItem value="能耗超限">能耗超限</SelectItem>
                <SelectItem value="异常充电">异常充电</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">处理状态</label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="全部">全部</SelectItem>
                <SelectItem value="待处理">待处理</SelectItem>
                <SelectItem value="已处理">已处理</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">查询</Button>
        </CardContent>
      </Card>

      {loading ? <PageSkeleton /> : filtered.length === 0 ? <EmptyState message="暂无异常报告" /> : (
        <ChartCard title="异常报告列表">
          <div className="overflow-auto max-h-96">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>报告时间</TableHead>
                  <TableHead>VIN</TableHead>
                  <TableHead>突变描述</TableHead>
                  <TableHead>推送渠道</TableHead>
                  <TableHead>接收人</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.slice(0, 20).map(r => (
                  <TableRow key={r.id}>
                    <TableCell className="text-xs">{r.time}</TableCell>
                    <TableCell className="font-mono text-xs">{r.vin}</TableCell>
                    <TableCell className="text-xs max-w-xs truncate">{r.description}</TableCell>
                    <TableCell>{r.channel}</TableCell>
                    <TableCell>{r.receiver}</TableCell>
                    <TableCell><Badge variant={r.status === '待处理' ? 'destructive' : 'default'}>{r.status}</Badge></TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Sheet>
                          <SheetTrigger asChild>
                            <Button size="sm" variant="ghost">详情</Button>
                          </SheetTrigger>
                          <SheetContent className="w-96">
                            <SheetHeader><SheetTitle>异常详情</SheetTitle></SheetHeader>
                            <div className="space-y-4 mt-4">
                              <div className="text-sm"><span className="text-gray-500">VIN:</span> {r.vin}</div>
                              <div className="text-sm"><span className="text-gray-500">描述:</span> {r.description}</div>
                              <div className="text-sm font-medium">突变前后对比</div>
                              <ResponsiveContainer width="100%" height={200}>
                                <LineChart data={detailData}>
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis dataKey="date" />
                                  <YAxis />
                                  <Tooltip />
                                  <Line type="monotone" dataKey="before" stroke="#3b82f6" name="突变前" />
                                  <Line type="monotone" dataKey="after" stroke="#ef4444" name="突变后" />
                                </LineChart>
                              </ResponsiveContainer>
                              <Button size="sm" className="w-full">标记为已处理</Button>
                              <Button size="sm" variant="outline" className="w-full">重新推送</Button>
                            </div>
                          </SheetContent>
                        </Sheet>
                      </div>
                    </TableCell>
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
