import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import EmptyState from '@/components/EmptyState';
import { generateTrendData, randomBetween } from '@/data/mock';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const initialServices = [
  { id: 1, name: '充电桩导航', provider: '星星充电', type: '充电服务', access: 'H5跳转', fee: '按次计费', status: true },
  { id: 2, name: '音乐流媒体', provider: '网易云音乐', type: '娱乐服务', access: 'API', fee: '包月', status: true },
  { id: 3, name: '停车场预约', provider: 'ETCP', type: '出行服务', access: 'H5跳转', fee: '免费', status: false },
];

export default function CpSpManagement() {
  const [services, setServices] = useState(initialServices);
  const [addOpen, setAddOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [newService, setNewService] = useState({ name: '', provider: '', type: '', access: 'H5跳转', fee: '' });

  const addService = () => {
    setServices([...services, { id: Date.now(), ...newService, status: true }]);
    setAddOpen(false);
  };

  const trendData = generateTrendData(30, Math.floor(randomBetween(100, 500)));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Input placeholder="搜索服务商" className="w-64" />
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700">+ 新增服务</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>新增生态服务</DialogTitle></DialogHeader>
            <div className="space-y-3 pt-2">
              <Input placeholder="服务名称" value={newService.name} onChange={e => setNewService({ ...newService, name: e.target.value })} />
              <Input placeholder="服务商" value={newService.provider} onChange={e => setNewService({ ...newService, provider: e.target.value })} />
              <Input placeholder="服务类型" value={newService.type} onChange={e => setNewService({ ...newService, type: e.target.value })} />
              <Input placeholder="资费说明" value={newService.fee} onChange={e => setNewService({ ...newService, fee: e.target.value })} />
              <Button size="sm" className="w-full" onClick={addService}>保存</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {services.length === 0 ? <EmptyState message="暂无生态服务" /> : (
        <Card className="border-gray-200 shadow-sm">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>服务名称</TableHead>
                  <TableHead>服务商</TableHead>
                  <TableHead>服务类型</TableHead>
                  <TableHead>接入方式</TableHead>
                  <TableHead>资费说明</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {services.map(s => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell>{s.provider}</TableCell>
                    <TableCell>{s.type}</TableCell>
                    <TableCell>{s.access}</TableCell>
                    <TableCell>{s.fee}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch checked={s.status} onCheckedChange={() => setServices(services.map(x => x.id === s.id ? { ...x, status: !x.status } : x))} />
                        <Badge variant={s.status ? 'default' : 'secondary'}>{s.status ? '启用' : '禁用'}</Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost">编辑</Button>
                        <Dialog open={statsOpen} onOpenChange={setStatsOpen}>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="ghost">使用统计</Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-lg">
                            <DialogHeader><DialogTitle>使用统计 - {s.name}</DialogTitle></DialogHeader>
                            <div className="space-y-4 pt-2">
                              <div className="grid grid-cols-3 gap-4 text-center">
                                <div>
                                  <div className="text-2xl font-bold">{Math.floor(randomBetween(1000, 5000))}</div>
                                  <div className="text-xs text-gray-500">调用次数</div>
                                </div>
                                <div>
                                  <div className="text-2xl font-bold">{Math.floor(randomBetween(900, 4900))}</div>
                                  <div className="text-xs text-gray-500">成功次数</div>
                                </div>
                                <div>
                                  <div className="text-2xl font-bold text-green-600">{randomBetween(95, 99.9).toFixed(1)}%</div>
                                  <div className="text-xs text-gray-500">成功率</div>
                                </div>
                              </div>
                              <ResponsiveContainer width="100%" height={200}>
                                <LineChart data={trendData}>
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                                  <YAxis />
                                  <Tooltip />
                                  <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={false} />
                                </LineChart>
                              </ResponsiveContainer>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Button size="sm" variant="ghost" className="text-red-500">删除</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
