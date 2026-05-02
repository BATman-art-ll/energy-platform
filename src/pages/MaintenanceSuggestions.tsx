import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import PageSkeleton from '@/components/PageSkeleton';
import EmptyState from '@/components/EmptyState';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Wrench, BookOpen, ClipboardList } from 'lucide-react';

export default function MaintenanceSuggestions() {
  const [loading, setLoading] = useState(true);
  const [vin, setVin] = useState('');
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(t);
  }, []);

  const generateItems = () => {
    setLoading(true);
    setTimeout(() => {
      setItems([
        { id: 1, name: '轮胎气压检查', status: '未执行', action: '建议检查四轮胎压至标准值' },
        { id: 2, name: '制动系统检查', status: '未执行', action: '检查制动盘磨损及制动液液位' },
        { id: 3, name: '空调滤芯更换', status: '未执行', action: '建议更换空调滤芯' },
        { id: 4, name: '高压线束检查', status: '未执行', action: '检查高压接插件是否松动' },
        { id: 5, name: '电池冷却液检查', status: '未执行', action: '检查冷却液液位及管路' },
      ]);
      setLoading(false);
    }, 500);
  };

  const updateStatus = (id: string, status: string) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, status } : item));
  };

  return (
    <div className="space-y-4">
      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">VIN <span className="text-red-500">*</span></label>
            <Input placeholder="输入VIN" value={vin} onChange={e => setVin(e.target.value)} className="w-48" />
          </div>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={generateItems}>生成检查清单</Button>
        </CardContent>
      </Card>

      {loading ? <PageSkeleton /> : items.length === 0 ? (
        <EmptyState message="无检查建议，可能该车无异常指标" />
      ) : (
        <Card className="border-gray-200 shadow-sm">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-2"><ClipboardList className="w-4 h-4" />智能检查清单</h3>
            <Button size="sm" variant="outline">导出PDF</Button>
          </div>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>检查项</TableHead>
                  <TableHead>推荐操作</TableHead>
                  <TableHead>SOP</TableHead>
                  <TableHead>案例</TableHead>
                  <TableHead>状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map(item => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="text-xs text-gray-600 max-w-xs">{item.action}</TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="ghost"><BookOpen className="w-4 h-4" /></Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader><DialogTitle>作业指引 - {item.name}</DialogTitle></DialogHeader>
                          <div className="text-sm text-gray-700 space-y-2">
                            <p>1. 准备相关工具和防护设备</p>
                            <p>2. 按照标准流程执行检查</p>
                            <p>3. 记录检查结果并拍照存档</p>
                            <p>4. 如有异常立即上报</p>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm" variant="ghost"><Wrench className="w-4 h-4" /></Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader><DialogTitle>历史相似案例</DialogTitle></DialogHeader>
                          <div className="text-sm text-gray-700">暂无相似案例记录。</div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                    <TableCell>
                      <Select value={item.status} onValueChange={(v) => updateStatus(item.id, v)}>
                        <SelectTrigger className="w-24 h-7 text-xs">
                          <Badge variant={item.status === '未执行' ? 'secondary' : item.status === '已执行' ? 'default' : 'outline'} className="text-xs">
                            {item.status}
                          </Badge>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="未执行">未执行</SelectItem>
                          <SelectItem value="已执行">已执行</SelectItem>
                          <SelectItem value="不适用">不适用</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="p-4 border-t border-gray-100">
              <Button size="sm" className="w-full">提交反馈</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
