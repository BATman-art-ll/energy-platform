import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import EmptyState from '@/components/EmptyState';

const initialProducts = [
  { id: 1, name: '实时数据查询包', code: 'P001', category: '数据服务', target: '车队客户', salesForm: '按次付费包', status: true },
  { id: 2, name: '远程锁车服务', code: 'P002', category: '锁车服务', target: '金融机构', salesForm: '不限次月度套餐', status: true },
  { id: 3, name: 'OTA升级服务', code: 'P003', category: 'OTA服务', target: '全部客户', salesForm: '按次付费包', status: false },
];

export default function ValueAddedProducts() {
  const [products, setProducts] = useState(initialProducts);
  const [addOpen, setAddOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', code: '', category: '数据服务', target: '', salesForm: '按次付费包' });

  const addProduct = () => {
    setProducts([...products, { id: Date.now(), ...newProduct, status: true }]);
    setAddOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-3 items-end">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">产品分类</label>
            <Select defaultValue="all">
              <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="数据服务">数据服务</SelectItem>
                <SelectItem value="锁车服务">锁车服务</SelectItem>
                <SelectItem value="OTA服务">OTA服务</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">状态</label>
            <Select defaultValue="all">
              <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="启用">启用</SelectItem>
                <SelectItem value="禁用">禁用</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700">+ 新增产品</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>新增增值服务产品</DialogTitle></DialogHeader>
            <div className="space-y-3 pt-2">
              <Input placeholder="产品名称" value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} />
              <Input placeholder="内部编码" value={newProduct.code} onChange={e => setNewProduct({ ...newProduct, code: e.target.value })} />
              <Select value={newProduct.category} onValueChange={(v) => setNewProduct({ ...newProduct, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="数据服务">数据服务</SelectItem>
                  <SelectItem value="锁车服务">锁车服务</SelectItem>
                  <SelectItem value="OTA服务">OTA服务</SelectItem>
                </SelectContent>
              </Select>
              <Input placeholder="目标客户群" value={newProduct.target} onChange={e => setNewProduct({ ...newProduct, target: e.target.value })} />
              <Select value={newProduct.salesForm} onValueChange={(v) => setNewProduct({ ...newProduct, salesForm: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="按次付费包">按次付费包</SelectItem>
                  <SelectItem value="不限次月度套餐">不限次月度套餐</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" className="w-full" onClick={addProduct}>保存</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {products.length === 0 ? <EmptyState message="暂无增值服务产品" /> : (
        <Card className="border-gray-200 shadow-sm">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>产品名称</TableHead>
                  <TableHead>内部编码</TableHead>
                  <TableHead>分类</TableHead>
                  <TableHead>目标客户群</TableHead>
                  <TableHead>销售形式</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map(p => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.name}</TableCell>
                    <TableCell className="font-mono text-xs">{p.code}</TableCell>
                    <TableCell>{p.category}</TableCell>
                    <TableCell>{p.target}</TableCell>
                    <TableCell>{p.salesForm}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch checked={p.status} onCheckedChange={() => setProducts(products.map(x => x.id === p.id ? { ...x, status: !x.status } : x))} />
                        <Badge variant={p.status ? 'default' : 'secondary'}>{p.status ? '启用' : '禁用'}</Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost">编辑</Button>
                        <Button size="sm" variant="ghost">设置销售形式</Button>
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
