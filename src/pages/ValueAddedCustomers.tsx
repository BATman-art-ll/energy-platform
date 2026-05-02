import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import EmptyState from '@/components/EmptyState';
import { randomBetween } from '@/data/mock';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const initialCustomers = [
  { id: 1, name: '北京物流集团', contract: 'C2024001', status: '正常', contact: '张经理', phone: '13800138001', subs: 3, balance: '正常' },
  { id: 2, name: '上海网约车平台', contract: 'C2024002', status: '正常', contact: '李总', phone: '13900139002', subs: 5, balance: '不足' },
  { id: 3, name: '深圳租赁公司', contract: 'C2024003', status: '停用', contact: '王经理', phone: '13700137003', subs: 1, balance: '耗尽' },
];

export default function ValueAddedCustomers() {
  const [customers, setCustomers] = useState(initialCustomers);
  const [detailCustomer, setDetailCustomer] = useState<any>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', contract: '', contact: '', phone: '' });

  const addCustomer = () => {
    setCustomers([...customers, { id: Date.now(), ...newCustomer, status: '正常', subs: 0, balance: '正常' }]);
    setAddOpen(false);
  };

  const getBalanceColor = (b: string) => {
    if (b === '正常') return 'bg-green-50 text-green-700';
    if (b === '不足') return 'bg-amber-50 text-amber-700';
    return 'bg-red-50 text-red-700';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          <Input placeholder="客户名称" className="w-48" />
          <Input placeholder="账户状态" className="w-32" />
          <Button size="sm" variant="outline">筛选</Button>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700">+ 新增客户</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>新增客户</DialogTitle></DialogHeader>
            <div className="space-y-3 pt-2">
              <Input placeholder="客户名称" value={newCustomer.name} onChange={e => setNewCustomer({ ...newCustomer, name: e.target.value })} />
              <Input placeholder="合同编号" value={newCustomer.contract} onChange={e => setNewCustomer({ ...newCustomer, contract: e.target.value })} />
              <Input placeholder="联系人" value={newCustomer.contact} onChange={e => setNewCustomer({ ...newCustomer, contact: e.target.value })} />
              <Input placeholder="联系电话" value={newCustomer.phone} onChange={e => setNewCustomer({ ...newCustomer, phone: e.target.value })} />
              <Button size="sm" className="w-full" onClick={addCustomer}>保存</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {customers.length === 0 ? <EmptyState message="暂无客户" /> : (
        <Card className="border-gray-200 shadow-sm">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>客户名称</TableHead>
                  <TableHead>合同编号</TableHead>
                  <TableHead>账户状态</TableHead>
                  <TableHead>联系人</TableHead>
                  <TableHead>联系电话</TableHead>
                  <TableHead>订阅产品数</TableHead>
                  <TableHead>剩余余量</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map(c => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell className="font-mono text-xs">{c.contract}</TableCell>
                    <TableCell><Badge variant={c.status === '正常' ? 'default' : 'secondary'}>{c.status}</Badge></TableCell>
                    <TableCell>{c.contact}</TableCell>
                    <TableCell>{c.phone}</TableCell>
                    <TableCell>{c.subs}</TableCell>
                    <TableCell><span className={`px-2 py-0.5 rounded text-xs font-medium ${getBalanceColor(c.balance)}`}>{c.balance}</span></TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost" onClick={() => setDetailCustomer(c)}>查看详情</Button>
                      <Button size="sm" variant="ghost">编辑</Button>
                      <Button size="sm" variant="ghost" className="text-red-500">删除</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {detailCustomer && (
        <Dialog open={!!detailCustomer} onOpenChange={() => setDetailCustomer(null)}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader><DialogTitle>客户详情 - {detailCustomer.name}</DialogTitle></DialogHeader>
            <Tabs defaultValue="info" className="w-full">
              <TabsList className="bg-white border">
                <TabsTrigger value="info">基本信息</TabsTrigger>
                <TabsTrigger value="subs">订阅管理</TabsTrigger>
                <TabsTrigger value="usage">使用情况</TabsTrigger>
              </TabsList>
              <TabsContent value="info" className="mt-4 space-y-2 text-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div><span className="text-gray-500">合同编号:</span> {detailCustomer.contract}</div>
                  <div><span className="text-gray-500">账户状态:</span> {detailCustomer.status}</div>
                  <div><span className="text-gray-500">联系人:</span> {detailCustomer.contact}</div>
                  <div><span className="text-gray-500">联系电话:</span> {detailCustomer.phone}</div>
                </div>
              </TabsContent>
              <TabsContent value="subs" className="mt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>产品名称</TableHead>
                      <TableHead>订阅起止</TableHead>
                      <TableHead>总购买量</TableHead>
                      <TableHead>已使用量</TableHead>
                      <TableHead>剩余余量</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Array.from({ length: detailCustomer.subs }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell>产品{i + 1}</TableCell>
                        <TableCell className="text-xs">2024-01-01 ~ 2024-12-31</TableCell>
                        <TableCell>{Math.floor(randomBetween(1000, 10000))}</TableCell>
                        <TableCell>{Math.floor(randomBetween(500, 5000))}</TableCell>
                        <TableCell>{Math.floor(randomBetween(200, 8000))}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TabsContent>
              <TabsContent value="usage" className="mt-4 space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1"><span>总购买量</span><span>10,000</span></div>
                  <Progress value={65} />
                  <div className="flex justify-between text-xs text-gray-500 mt-1"><span>已使用 6,500</span><span>剩余 3,500</span></div>
                </div>
                {detailCustomer.balance !== '正常' && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-amber-800 text-sm flex items-center justify-between">
                    <span>剩余余量不足，建议及时续费。</span>
                    <Button size="sm" variant="outline">发送提醒</Button>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
