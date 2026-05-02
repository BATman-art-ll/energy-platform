import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import EmptyState from '@/components/EmptyState';

export default function ReportService() {
  const [reportType, setReportType] = useState('单车报告');
  const [period, setPeriod] = useState('上周');
  const [generated, setGenerated] = useState(false);

  const generate = () => {
    setGenerated(false);
    setTimeout(() => setGenerated(true), 800);
  };

  return (
    <div className="space-y-4">
      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-4 space-y-4">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">报告类型</label>
            <div className="flex gap-2 flex-wrap">
              {['单车报告', '车队报告', '充电行为分析报告'].map(t => (
                <Button key={t} size="sm" variant={reportType === t ? 'default' : 'outline'} onClick={() => setReportType(t)}>{t}</Button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 items-end">
            {reportType === '单车报告' && (
              <div>
                <label className="text-xs text-gray-500 mb-1 block">VIN</label>
                <Input placeholder="输入VIN" className="w-48" />
              </div>
            )}
            <div>
              <label className="text-xs text-gray-500 mb-1 block">周期</label>
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="上周">上周</SelectItem>
                  <SelectItem value="上月">上月</SelectItem>
                  <SelectItem value="上季度">上季度</SelectItem>
                  <SelectItem value="自定义">自定义</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {period === '自定义' && (
              <>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">开始日期</label>
                  <Input type="date" className="w-36" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">结束日期</label>
                  <Input type="date" className="w-36" />
                </div>
              </>
            )}
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={generate}>生成报告</Button>
          </div>
        </CardContent>
      </Card>

      {generated ? (
        <Card className="border-gray-200 shadow-sm">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold">报告预览</h3>
            <div className="flex gap-2">
              <Button size="sm" variant="outline">下载PDF</Button>
              <Button size="sm" variant="outline">下载Word</Button>
              <Button size="sm" variant="outline">发送邮件</Button>
            </div>
          </div>
          <CardContent className="p-6 space-y-4">
            <div className="text-center border-b pb-4">
              <h2 className="text-xl font-bold">{reportType} - {period}</h2>
              <p className="text-sm text-gray-500 mt-1">生成时间: {new Date().toLocaleString()}</p>
            </div>
            <div className="space-y-2 text-sm text-gray-700">
              <p>一、能耗总览：本期平均能耗 16.2 kWh/100km，较上期下降 3.5%。</p>
              <p>二、行程分布：共行驶 1,250 km，其中高速路段占比 35%，城区路段占比 45%。</p>
              <p>三、充电行为：充电 12 次，快充占比 60%，平均充电起始 SOC 32%。</p>
              <p>四、异常事件：本期共触发 2 起异常事件，均已处理闭环。</p>
              <p>五、对比分析：与同款车队平均水平相比，能耗表现优于 78% 的车辆。</p>
            </div>
            <div className="flex items-center gap-2 pt-4 border-t">
              <Input placeholder="输入邮箱地址" className="w-64" />
              <Button size="sm">发送</Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <EmptyState message="点击“生成报告”查看预览" />
      )}
    </div>
  );
}
