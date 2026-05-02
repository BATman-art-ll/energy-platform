import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import StatCard from '@/components/StatCard';
import ChartCard from '@/components/ChartCard';
import PageSkeleton from '@/components/PageSkeleton';
import EmptyState from '@/components/EmptyState';
import { mockAlertRecords, alertTypes } from '@/data/mock';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

export default function AlertRecords() {
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('全部');
  const [statusFilter, setStatusFilter] = useState('全部');

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const filtered = mockAlertRecords.filter(r => {
    const tOk = typeFilter === '全部' || r.type === typeFilter;
    const sOk = statusFilter === '全部' || r.status === statusFilter;
    return tOk && sOk;
  });

  const stats = alertTypes.map(t => ({
    name: t,
    count: mockAlertRecords.filter(r => r.type === t).length,
  }));

  const total = mockAlertRecords.length;
  const readCount = mockAlertRecords.filter(r => r.readStatus === '已读').length;
  const processedRate = Math.round(mockAlertRecords.filter(r => r.status === '已处理').length / total * 100);

  return (
    <div className="space-y-4">
      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">提醒类型</label>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="全部">全部</SelectItem>
                {alertTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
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
          <div>
            <label className="text-xs text-gray-500 mb-1 block">VIN</label>
            <Input placeholder="输入VIN" className="w-40" />
          </div>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">查询</Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="总提醒数" value={total} loading={loading} />
        <StatCard title="已读数" value={readCount} loading={loading} />
        <StatCard title="处理率" value={processedRate} unit="%" loading={loading} />
      </div>

      {loading ? <PageSkeleton /> : (
        <>
          <ChartCard title="各类型提醒触发次数">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={stats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="提醒事件列表">
            {filtered.length === 0 ? <EmptyState message="当前筛选条件下无提醒记录" /> : (
              <div className="overflow-auto max-h-96">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>触发时间</TableHead>
                      <TableHead>提醒类型</TableHead>
                      <TableHead>内容摘要</TableHead>
                      <TableHead>接收方式</TableHead>
                      <TableHead>阅读状态</TableHead>
                      <TableHead>操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.slice(0, 20).map(r => (
                      <TableRow key={r.id} className={r.readStatus === '未读' ? 'bg-blue-50' : ''}>
                        <TableCell className="text-xs">{r.triggerTime}</TableCell>
                        <TableCell><Badge variant="outline">{r.type}</Badge></TableCell>
                        <TableCell className="text-xs max-w-xs truncate">{r.summary}</TableCell>
                        <TableCell>{r.channel}</TableCell>
                        <TableCell>{r.readStatus}</TableCell>
                        <TableCell>
                          <Sheet>
                            <SheetTrigger asChild>
                              <Button size="sm" variant="ghost">详情</Button>
                            </SheetTrigger>
                            <SheetContent className="w-96">
                              <SheetHeader><SheetTitle>提醒详情</SheetTitle></SheetHeader>
                              <div className="space-y-3 mt-4 text-sm">
                                <div><span className="text-gray-500">触发时间:</span> {r.triggerTime}</div>
                                <div><span className="text-gray-500">类型:</span> {r.type}</div>
                                <div><span className="text-gray-500">摘要:</span> {r.summary}</div>
                                <div><span className="text-gray-500">推送渠道:</span> {r.channel}</div>
                                <div><span className="text-gray-500">接收人:</span> {r.receiver}</div>
                                <Button size="sm" className="w-full mt-4">标记已处理</Button>
                              </div>
                            </SheetContent>
                          </Sheet>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </ChartCard>
        </>
      )}
    </div>
  );
}
