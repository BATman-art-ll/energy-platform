import { useState, useEffect, useRef } from 'react';
import TimeFilter from '@/components/TimeFilter';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import ChartCard from '@/components/ChartCard';
import PageSkeleton from '@/components/PageSkeleton';
import EmptyState from '@/components/EmptyState';
import { generateTripData } from '@/data/mock';
import {
  LayoutEditorProvider,
  EditableField,
  EditableTableColumn,
  FullEditToolbar,
  type FieldDef,
  type TableColumnDef,
} from '@/components/PageLayoutEditor';

/* ───── 字段池 ───── */
const tripFieldPool: FieldDef[] = [
  { id: 'trip_list', label: '行程列表', category: '表格', defaultVisible: true },
  { id: 'trip_map', label: '行程轨迹地图', category: '地图', defaultVisible: true },
];

/* ───── 表格列池 ───── */
const tripColumnPool: TableColumnDef[] = [
  { id: 'vin', label: 'VIN', defaultVisible: true },
  { id: 'time', label: '起止时间', defaultVisible: true },
  { id: 'distance', label: '总里程(km)', defaultVisible: true },
  { id: 'energy', label: '总耗电量(kWh)', defaultVisible: true },
  { id: 'load', label: '载重(吨)', defaultVisible: true },
  { id: 'brake', label: '制动总能量(kWh)', defaultVisible: true },
  { id: 'recover', label: '回收总能量(kWh)', defaultVisible: true },
  { id: 'efficiency', label: '回收效率(%)', defaultVisible: true },
  { id: 'avgEnergy', label: '平均能耗', defaultVisible: true },
  { id: 'duration', label: '时长(分)', defaultVisible: true },
  { id: 'abnormal', label: '异常', defaultVisible: true },
];

/* ─────────────── 行程轨迹地图 Canvas ─────────────── */
function TripMapCanvas({ trip }: { trip: any }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const W = rect.width;
    const H = rect.height;

    ctx.fillStyle = '#f0f4f8';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#dce3eb';
    ctx.lineWidth = 2;
    const gridSize = 40;
    for (let x = 0; x < W; x += gridSize) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += gridSize) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    ctx.strokeStyle = '#c5d0dc';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, H * 0.35); ctx.lineTo(W, H * 0.35); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, H * 0.65); ctx.lineTo(W, H * 0.65); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.25, 0); ctx.lineTo(W * 0.25, H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.65, 0); ctx.lineTo(W * 0.65, H); ctx.stroke();

    const waypoints: [number, number][] = [
      [W * 0.12, H * 0.75], [W * 0.18, H * 0.68], [W * 0.22, H * 0.55], [W * 0.28, H * 0.42],
      [W * 0.38, H * 0.38], [W * 0.48, H * 0.45], [W * 0.55, H * 0.52], [W * 0.62, H * 0.48],
      [W * 0.72, H * 0.40], [W * 0.82, H * 0.32], [W * 0.88, H * 0.25],
    ];

    const segmentColors = ['#3b82f6', '#3b82f6', '#60a5fa', '#f59e0b', '#f97316', '#ef4444', '#f97316', '#f59e0b', '#60a5fa', '#3b82f6'];
    for (let i = 0; i < waypoints.length - 1; i++) {
      const [x1, y1] = waypoints[i], [x2, y2] = waypoints[i + 1];
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.strokeStyle = segmentColors[i] || '#3b82f6';
      ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    }
    for (let i = 0; i < waypoints.length - 1; i++) {
      const [x1, y1] = waypoints[i], [x2, y2] = waypoints[i + 1];
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.strokeStyle = (segmentColors[i] || '#3b82f6') + '30';
      ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke();
    }

    waypoints.forEach(([x, y], idx) => {
      if (idx === 0 || idx === waypoints.length - 1) return;
      ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.strokeStyle = segmentColors[idx] || '#3b82f6';
      ctx.lineWidth = 2; ctx.stroke();
    });

    const [sx, sy] = waypoints[0];
    ctx.beginPath(); ctx.arc(sx, sy, 12, 0, Math.PI * 2); ctx.fillStyle = 'rgba(59,130,246,0.2)'; ctx.fill();
    ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fillStyle = '#3b82f6'; ctx.fill();
    ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();

    const [ex, ey] = waypoints[waypoints.length - 1];
    ctx.beginPath(); ctx.arc(ex, ey, 12, 0, Math.PI * 2); ctx.fillStyle = 'rgba(16,185,129,0.2)'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex, ey, 8, 0, Math.PI * 2); ctx.fillStyle = '#10b981'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex, ey, 4, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();

    const [lx, ly] = waypoints[6];
    ctx.beginPath(); ctx.arc(lx, ly, 14, 0, Math.PI * 2); ctx.fillStyle = 'rgba(245,158,11,0.2)'; ctx.fill();
    ctx.beginPath(); ctx.arc(lx, ly, 9, 0, Math.PI * 2); ctx.fillStyle = '#f59e0b'; ctx.fill();
    ctx.beginPath(); ctx.arc(lx, ly, 5, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();

    ctx.fillStyle = '#8b9bb4'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('建国路', W * 0.15, H * 0.33);
    ctx.fillText('运河大街', W * 0.75, H * 0.63);
    ctx.fillText('京通快速路', W * 0.50, H * 0.25);
    ctx.fillText('东五环', W * 0.65, H * 0.85);

    const legendX = W - 110, legendY = 12;
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; roundRect(ctx, legendX - 4, legendY - 4, 105, 78, 6); ctx.fill();
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1; roundRect(ctx, legendX - 4, legendY - 4, 105, 78, 6); ctx.stroke();
    [
      { color: '#3b82f6', label: '低能耗' },
      { color: '#f59e0b', label: '中能耗' },
      { color: '#ef4444', label: '高能耗' },
    ].forEach((item, i) => {
      const y = legendY + i * 22 + 8;
      ctx.beginPath(); ctx.moveTo(legendX, y); ctx.lineTo(legendX + 18, y);
      ctx.strokeStyle = item.color; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
      ctx.fillStyle = '#475569'; ctx.font = '10px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(item.label, legendX + 24, y + 1);
    });
  }, [trip]);

  return <canvas ref={canvasRef} className="w-full rounded-lg" style={{ display: 'block', height: '100%' }} />;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/* ───────────────────────────────────────────────────── */

export default function TripAnalysis() {
  return (
    <LayoutEditorProvider pageId="trip-analysis" fieldPool={tripFieldPool} columnPool={tripColumnPool}>
      <TripAnalysisContent />
    </LayoutEditorProvider>
  );
}

function TripAnalysisContent() {
  const [loading, setLoading] = useState(true);
  const [powerType, setPowerType] = useState('全部');
  const [vinInput, setVinInput] = useState('VIN000001');
  const [selectedTrip, setSelectedTrip] = useState<any>(null);
  const [minDist, setMinDist] = useState('');
  const [maxDist, setMaxDist] = useState('');
  const [minEnergy, setMinEnergy] = useState('');
  const [maxEnergy, setMaxEnergy] = useState('');
  const [hasAbnormal, setHasAbnormal] = useState('全部');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const timeRange = '近7天';
  const trips = generateTripData(vinInput, timeRange === '近7天' ? 7 : 30);
  const filteredTrips = trips.filter(t => {
    const dOk = (!minDist || t.distance >= parseFloat(minDist)) && (!maxDist || t.distance <= parseFloat(maxDist));
    const eOk = (!minEnergy || t.avgEnergy >= parseFloat(minEnergy)) && (!maxEnergy || t.avgEnergy <= parseFloat(maxEnergy));
    const aOk = hasAbnormal === '全部' ? true : hasAbnormal === '是' ? t.hasAbnormal : !t.hasAbnormal;
    return dOk && eOk && aOk;
  });

  const currentTrip = selectedTrip || filteredTrips[0];

  return (
    <div className="space-y-4">
      {/* 筛选栏 */}
      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">动力类型</label>
            <select
              value={powerType}
              onChange={e => setPowerType(e.target.value)}
              className="h-9 w-40 rounded-md border border-gray-300 bg-white px-3 py-1 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="全部">全部</option>
              <option value="纯电车">纯电车</option>
              <option value="增程车">增程车</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">VIN</label>
            <Input placeholder="输入VIN" value={vinInput} onChange={e => setVinInput(e.target.value)} className="w-48 text-sm" />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">时间范围</label>
            <TimeFilter onQuery={() => { setLoading(true); setTimeout(() => setLoading(false), 700); }} />
          </div>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">查询</Button>
        </CardContent>
      </Card>

      <div className="flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setShowFilters(!showFilters)}>
          {showFilters ? '收起筛选' : '更多筛选'}
        </Button>
        {showFilters && (
          <div className="flex gap-2 items-center">
            <Input placeholder="最小里程" value={minDist} onChange={e => setMinDist(e.target.value)} className="w-28 h-8 text-xs" />
            <span className="text-gray-400">~</span>
            <Input placeholder="最大里程" value={maxDist} onChange={e => setMaxDist(e.target.value)} className="w-28 h-8 text-xs" />
            <Input placeholder="最小能耗" value={minEnergy} onChange={e => setMinEnergy(e.target.value)} className="w-28 h-8 text-xs" />
            <span className="text-gray-400">~</span>
            <Input placeholder="最大能耗" value={maxEnergy} onChange={e => setMaxEnergy(e.target.value)} className="w-28 h-8 text-xs" />
            <Select value={hasAbnormal} onValueChange={setHasAbnormal}>
              <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="全部">全部</SelectItem>
                <SelectItem value="是">有异常</SelectItem>
                <SelectItem value="否">无异常</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* 编辑工具栏 */}
      <FullEditToolbar pageId="trip-analysis" />

      {loading ? <PageSkeleton /> : filteredTrips.length === 0 ? <EmptyState message="该车辆在选定时间范围内无行程数据" /> : (
        <div className="space-y-4">
          {/* 行程列表 — 可编辑表格 */}
          <EditableField fieldId="trip_list">
            <ChartCard title={`行程列表 (共${filteredTrips.length}条)`}>
              <div className="overflow-auto max-h-80">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <EditableTableColumn columnId="vin"><TableHead className="text-xs font-semibold whitespace-nowrap">VIN</TableHead></EditableTableColumn>
                      <EditableTableColumn columnId="time"><TableHead className="text-xs font-semibold whitespace-nowrap">起止时间</TableHead></EditableTableColumn>
                      <EditableTableColumn columnId="distance"><TableHead className="text-xs font-semibold whitespace-nowrap">总里程(km)</TableHead></EditableTableColumn>
                      <EditableTableColumn columnId="energy"><TableHead className="text-xs font-semibold whitespace-nowrap">总耗电量(kWh)</TableHead></EditableTableColumn>
                      <EditableTableColumn columnId="load"><TableHead className="text-xs font-semibold whitespace-nowrap">载重(吨)</TableHead></EditableTableColumn>
                      <EditableTableColumn columnId="brake"><TableHead className="text-xs font-semibold whitespace-nowrap">制动总能量(kWh)</TableHead></EditableTableColumn>
                      <EditableTableColumn columnId="recover"><TableHead className="text-xs font-semibold whitespace-nowrap">回收总能量(kWh)</TableHead></EditableTableColumn>
                      <EditableTableColumn columnId="efficiency"><TableHead className="text-xs font-semibold whitespace-nowrap">回收效率(%)</TableHead></EditableTableColumn>
                      <EditableTableColumn columnId="avgEnergy"><TableHead className="text-xs font-semibold whitespace-nowrap">平均能耗</TableHead></EditableTableColumn>
                      <EditableTableColumn columnId="duration"><TableHead className="text-xs font-semibold whitespace-nowrap">时长(分)</TableHead></EditableTableColumn>
                      <EditableTableColumn columnId="abnormal"><TableHead className="text-xs font-semibold whitespace-nowrap">异常</TableHead></EditableTableColumn>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTrips.slice(0, 15).map(trip => (
                      <TableRow
                        key={trip.id}
                        className={currentTrip?.id === trip.id ? 'bg-blue-50 cursor-pointer' : 'cursor-pointer hover:bg-gray-50'}
                        onClick={() => setSelectedTrip(trip)}
                      >
                        <TableCell className="text-xs font-mono text-gray-600 whitespace-nowrap">{trip.vin.slice(-8)}</TableCell>
                        <TableCell className="text-xs whitespace-nowrap">{trip.startTime}<br/><span className="text-gray-400">~ {trip.endTime}</span></TableCell>
                        <TableCell className="text-xs font-medium whitespace-nowrap">{trip.distance}</TableCell>
                        <TableCell className="text-xs font-medium whitespace-nowrap">{trip.energy}</TableCell>
                        <TableCell className="text-xs font-medium whitespace-nowrap">{trip.avgLoad}</TableCell>
                        <TableCell className="text-xs font-medium text-rose-600 whitespace-nowrap">{trip.brakeEnergy}</TableCell>
                        <TableCell className="text-xs font-medium text-violet-600 whitespace-nowrap">{trip.recoverEnergy}</TableCell>
                        <TableCell className="text-xs font-medium whitespace-nowrap">
                          <span className={trip.recoverEfficiency > 40 ? 'text-violet-600' : trip.recoverEfficiency > 25 ? 'text-amber-600' : 'text-gray-500'}>
                            {trip.recoverEfficiency}%
                          </span>
                        </TableCell>
                        <TableCell className="text-xs font-medium whitespace-nowrap">{trip.avgEnergy} kWh/100km</TableCell>
                        <TableCell className="text-xs whitespace-nowrap">{trip.duration}</TableCell>
                        <TableCell className="text-xs whitespace-nowrap">{trip.hasAbnormal ? <Badge variant="destructive" className="text-xs">有</Badge> : <span className="text-gray-400">-</span>}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </ChartCard>
          </EditableField>

          {/* 行程轨迹地图 */}
          {currentTrip && (
            <EditableField fieldId="trip_map">
              <ChartCard title="行程轨迹地图">
                <div className="flex items-center gap-3 mb-3 overflow-x-auto pb-1">
                  <div className="flex items-center gap-1.5 bg-blue-50 rounded-full px-3 py-1.5">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <span className="text-xs text-gray-700 font-medium">起点 SOC: 85%</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-amber-50 rounded-full px-3 py-1.5">
                    <div className="w-2 h-2 rounded-full bg-amber-500" />
                    <span className="text-xs text-gray-700 font-medium">最低 SOC: 62%</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-green-50 rounded-full px-3 py-1.5">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-xs text-gray-700 font-medium">终点 SOC: 48%</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-red-50 rounded-full px-3 py-1.5">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <span className="text-xs text-gray-700 font-medium">最高电耗点: 28.5 kWh/100km</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-gray-50 rounded-full px-3 py-1.5">
                    <span className="text-xs text-gray-600">轨迹点: 1,247个</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="bg-blue-50 rounded-lg p-3">
                    <div className="text-xs text-blue-500 font-medium mb-1">起点</div>
                    <div className="text-sm font-semibold text-gray-900">北京市朝阳区建国路</div>
                    <div className="text-xs text-gray-400 mt-0.5">{currentTrip.startTime}</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3">
                    <div className="text-xs text-green-500 font-medium mb-1">终点</div>
                    <div className="text-sm font-semibold text-gray-900">北京市通州区运河大街</div>
                    <div className="text-xs text-gray-400 mt-0.5">{currentTrip.endTime}</div>
                  </div>
                </div>
                <div style={{ height: 480 }}>
                  <TripMapCanvas trip={currentTrip} />
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <Button size="sm" variant="outline">播放</Button>
                  <Button size="sm" variant="outline">暂停</Button>
                  <Select defaultValue="1x">
                    <SelectTrigger className="w-20 h-7 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1x">1x</SelectItem>
                      <SelectItem value="2x">2x</SelectItem>
                      <SelectItem value="4x">4x</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </ChartCard>
            </EditableField>
          )}
        </div>
      )}
    </div>
  );
}
