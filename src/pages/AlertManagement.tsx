import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { alertTypes } from '@/data/mock';

const rulesData = alertTypes.slice(0, 5).map((t, i) => ({
  id: i + 1,
  eventType: t,
  name: `${t}规则`,
  condition: i % 2 === 0 ? '偏差>15%, 连续3天' : '电压<11.8V, 持续>30分钟',
  period: ['7天', '14天', '30天'][i % 3],
  status: i % 3 === 0 ? '禁用' : '启用',
}));

const strategiesData = [
  { id: 1, eventType: '能耗异常', severity: '高', channel: '飞书+短信', role: '研发工程师', enabled: true },
  { id: 2, eventType: '小电池亏电', severity: '中', channel: 'App推送', role: '车主', enabled: true },
  { id: 3, eventType: '维保提醒', severity: '低', channel: '邮件', role: '服务顾问', enabled: false },
];

export default function AlertManagement() {
  const [rules, setRules] = useState(rulesData);
  const [strategies, setStrategies] = useState(strategiesData);
  const [addRuleOpen, setAddRuleOpen] = useState(false);
  const [addStrategyOpen, setAddStrategyOpen] = useState(false);
  const [newRule, setNewRule] = useState({ eventType: alertTypes[0], name: '', condition: '', period: '7天' });
  const [newStrategy, setNewStrategy] = useState({ eventType: alertTypes[0], severity: '中', channel: '飞书', role: '' });

  const addRule = () => {
    setRules([...rules, { id: Date.now(), ...newRule, status: '启用' }]);
    setAddRuleOpen(false);
  };

  const addStrategy = () => {
    setStrategies([...strategies, { id: Date.now(), ...newStrategy, enabled: true }]);
    setAddStrategyOpen(false);
  };

  return (
    <div className="space-y-4">
      <Tabs defaultValue="rules" className="w-full">
        <TabsList className="bg-white border">
          <TabsTrigger value="rules">提醒规则配置</TabsTrigger>
          <TabsTrigger value="strategies">推送策略配置</TabsTrigger>
        </TabsList>

        <TabsContent value="rules" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Dialog open={addRuleOpen} onOpenChange={setAddRuleOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">+ 新增规则</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>新增提醒规则</DialogTitle></DialogHeader>
                <div className="space-y-3 pt-2">
                  <div>
                    <label className="text-xs text-gray-500">事件类型</label>
                    <Select value={newRule.eventType} onValueChange={(v) => setNewRule({ ...newRule, eventType: v })}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {alertTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">规则名称</label>
                    <Input value={newRule.name} onChange={e => setNewRule({ ...newRule, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">触发条件摘要</label>
                    <Input value={newRule.condition} onChange={e => setNewRule({ ...newRule, condition: e.target.value })} placeholder="如：偏差>15%, 连续3天" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">统计周期</label>
                    <Select value={newRule.period} onValueChange={(v) => setNewRule({ ...newRule, period: v })}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7天">7天</SelectItem>
                        <SelectItem value="14天">14天</SelectItem>
                        <SelectItem value="30天">30天</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button size="sm" className="w-full" onClick={addRule}>保存并启用</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="border-gray-200 shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>事件类型</TableHead>
                    <TableHead>规则名称</TableHead>
                    <TableHead>触发条件</TableHead>
                    <TableHead>统计周期</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rules.map(r => (
                    <TableRow key={r.id}>
                      <TableCell>{r.eventType}</TableCell>
                      <TableCell className="font-medium">{r.name}</TableCell>
                      <TableCell className="text-xs text-gray-600">{r.condition}</TableCell>
                      <TableCell>{r.period}</TableCell>
                      <TableCell><Badge variant={r.status === '启用' ? 'default' : 'secondary'}>{r.status}</Badge></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost">编辑</Button>
                          <Button size="sm" variant="ghost">测试</Button>
                          <Button size="sm" variant="ghost">记录</Button>
                          <Button size="sm" variant="ghost" className="text-red-500">删除</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="strategies" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Dialog open={addStrategyOpen} onOpenChange={setAddStrategyOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">+ 新增策略</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>新增推送策略</DialogTitle></DialogHeader>
                <div className="space-y-3 pt-2">
                  <div>
                    <label className="text-xs text-gray-500">事件类型</label>
                    <Select value={newStrategy.eventType} onValueChange={(v) => setNewStrategy({ ...newStrategy, eventType: v })}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {alertTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">严重等级</label>
                    <Select value={newStrategy.severity} onValueChange={(v) => setNewStrategy({ ...newStrategy, severity: v })}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="高">高</SelectItem>
                        <SelectItem value="中">中</SelectItem>
                        <SelectItem value="低">低</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">推送渠道</label>
                    <Select value={newStrategy.channel} onValueChange={(v) => setNewStrategy({ ...newStrategy, channel: v })}>
                      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="飞书">飞书</SelectItem>
                        <SelectItem value="短信">短信</SelectItem>
                        <SelectItem value="App">App</SelectItem>
                        <SelectItem value="邮件">邮件</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500">接收角色</label>
                    <Input value={newStrategy.role} onChange={e => setNewStrategy({ ...newStrategy, role: e.target.value })} />
                  </div>
                  <Button size="sm" className="w-full" onClick={addStrategy}>保存</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="border-gray-200 shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>事件类型</TableHead>
                    <TableHead>严重等级</TableHead>
                    <TableHead>推送渠道</TableHead>
                    <TableHead>接收角色</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {strategies.map(s => (
                    <TableRow key={s.id}>
                      <TableCell>{s.eventType}</TableCell>
                      <TableCell><Badge variant={s.severity === '高' ? 'destructive' : s.severity === '中' ? 'default' : 'secondary'}>{s.severity}</Badge></TableCell>
                      <TableCell>{s.channel}</TableCell>
                      <TableCell>{s.role}</TableCell>
                      <TableCell><Badge variant={s.enabled ? 'default' : 'secondary'}>{s.enabled ? '启用' : '禁用'}</Badge></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost">编辑</Button>
                          <Button size="sm" variant="ghost" onClick={() => setStrategies(strategies.map(x => x.id === s.id ? { ...x, enabled: !x.enabled } : x))}>
                            {s.enabled ? '禁用' : '启用'}
                          </Button>
                          <Button size="sm" variant="ghost">测试</Button>
                          <Button size="sm" variant="ghost" className="text-red-500">删除</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
