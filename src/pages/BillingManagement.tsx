import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import EmptyState from '@/components/EmptyState';
import { randomBetween } from '@/data/mock';

const initialRules = [
  { id: 1, product: '实时数据查询包', mode: '按次', price: '0.5元/次', status: true },
  { id: 2, product: '远程锁车服务', mode: '按车', price: '2元/车/月', status: true },
  { id: 3, product: 'OTA升级服务', mode: '按量', price: '10元/次', status: false },
];

const initialLogs = Array.from({ length: 15 }, (_, i) => ({
  id: `L${i + 1}`,
  time: `2024-01-${String(Math.floor(randomBetween(1, 28))).padStart(2, '0')} ${String(Math.floor(randomBetween(0, 23))).padStart(2, '0')}:00`,
  product: ['实时数据查询包', '远程锁车服务', 'OTA升级服务'][i % 3],
  type: ['查询', '锁车', '升级'][i % 3],
  vin: `VIN${String(Math.floor(randomBetween(1, 100))).padStart(6, '0')}`,
  customer: ['北京物流', '上海网约车', '深圳租赁'][i % 3],
  quantity: Math.floor(randomBetween(1, 10)),
  amount: randomBetween(0.5, 100).toFixed(2),
  result: Math.random() > 0.1 ? '成功' : '失败',
}));

export default function BillingManagement() {
  const [rules, setRules] = useState(initialRules);
  const [logs] = useState(initialLogs);
  const [addRuleOpen, setAddRuleOpen] = useState(false);
  const [newRule, setNewRule] = useState({ product: '', mode: '按次', price: '' });

  const addRule = () => {
    setRules([...rules, { id: Date.now(), ...newRule, status: true }]);
    setAddRuleOpen(false);
  };

  return (
    <div className="space-y-4">
      <Tabs defaultValue="rules" className="w-full">
        <TabsList className="bg-white border">
          <TabsTrigger value="rules">计费规则配置</TabsTrigger>
          <TabsTrigger value="logs">服务使用日志</TabsTrigger>
          <TabsTrigger value="bill">对账单</TabsTrigger>
        </TabsList>

        <TabsContent value="rules" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Dialog open={addRuleOpen} onOpenChange={setAddRuleOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">+ 新增规则</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>新增计费规则</DialogTitle></DialogHeader>
                <div className="space-y-3 pt-2">
                  <Input placeholder="产品名称" value={newRule.product} onChange={e => setNewRule({ ...newRule, product: e.target.value })} />
                  <Select value={newRule.mode} onValueChange={(v) => setNewRule({ ...newRule, mode: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="按次">按次</SelectItem>
                      <SelectItem value="按车">按车</SelectItem>
                      <SelectItem value="按量">按量</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input placeholder="单价，如 0.5元/次" value={newRule.price} onChange={e => setNewRule({ ...newRule, price: e.target.value })} />
                  <Button size="sm" className="w-full" onClick={addRule}>保存</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {rules.length === 0 ? <EmptyState message="暂无计费规则" /> : (
            <Card className="border-gray-200 shadow-sm">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>产品名称</TableHead>
                      <TableHead>计费模式</TableHead>
                      <TableHead>单价</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead>操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rules.map(r => (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium">{r.product}</TableCell>
                        <TableCell>{r.mode}</TableCell>
                        <TableCell>{r.price}</TableCell>
                        <TableCell><Badge variant={r.status ? 'default' : 'secondary'}>{r.status ? '启用' : '禁用'}</Badge></TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost">编辑</Button>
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
        </TabsContent>

        <TabsContent value="logs" className="mt-4 space-y-4">
          <Card className="border-gray-200 shadow-sm">
            <CardContent className="p-4 flex flex-wrap gap-3 items-end">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">时间范围</label>
                <Select defaultValue="近30天">
                  <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="近7天">近7天</SelectItem>
                    <SelectItem value="近30天">近30天</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">产品名称</label>
                <Select defaultValue="all">
                  <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部</SelectItem>
                    <SelectItem value="实时数据查询包">实时数据查询包</SelectItem>
                    <SelectItem value="远程锁车服务">远程锁车服务</SelectItem>
                    <SelectItem value="OTA升级服务">OTA升级服务</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">查询</Button>
              <Button size="sm" variant="outline">导出Excel</Button>
            </CardContent>
          </Card>

          {logs.length === 0 ? <EmptyState message="暂无使用记录" /> : (
            <Card className="border-gray-200 shadow-sm">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>时间</TableHead>
                      <TableHead>产品名称</TableHead>
                      <TableHead>操作类型</TableHead>
                      <TableHead>VIN</TableHead>
                      <TableHead>客户名称</TableHead>
                      <TableHead>消耗数量</TableHead>
                      <TableHead>计费金额</TableHead>
                      <TableHead>调用结果</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.map(l => (
                      <TableRow key={l.id}>
                        <TableCell className="text-xs">{l.time}</TableCell>
                        <TableCell>{l.product}</TableCell>
                        <TableCell>{l.type}</TableCell>
                        <TableCell className="font-mono text-xs">{l.vin}</TableCell>
                        <TableCell>{l.customer}</TableCell>
                        <TableCell>{l.quantity}</TableCell>
                        <TableCell>¥{l.amount}</TableCell>
                        <TableCell><Badge variant={l.result === '成功' ? 'default' : 'destructive'}>{l.result}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="bill" className="mt-4 space-y-4">
          <Card className="border-gray-200 shadow-sm">
            <CardContent className="p-4 flex flex-wrap gap-3 items-end">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">客户</label>
                <Select defaultValue="all">
                  <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部客户</SelectItem>
                    <SelectItem value="北京物流">北京物流</SelectItem>
                    <SelectItem value="上海网约车">上海网约车</SelectItem>
                    <SelectItem value="深圳租赁">深圳租赁</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">时间范围</label>
                <Select defaultValue="本月">
                  <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="本月">本月</SelectItem>
                    <SelectItem value="上月">上月</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">生成对账单</Button>
            </CardContent>
          </Card>
          <EmptyState message="请选择客户和时间范围生成对账单" />
        </TabsContent>
      </Tabs>
    </div>
  );
}
