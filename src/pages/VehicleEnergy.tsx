import { useState, useEffect, useRef, useCallback } from 'react';
import TimeFilter from '@/components/TimeFilter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import ChartCard from '@/components/ChartCard';
import PageSkeleton from '@/components/PageSkeleton';
import { randomBetween } from '@/data/mock';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import ReactEChartsCore from 'echarts-for-react';
import * as echarts from 'echarts';
import 'echarts/lib/chart/sankey';
import { Grid3x3 } from 'lucide-react';

/* ═══════════════════════════════════════════════════════════════
 *  整车能耗分析 — 能量流全景桑基图（逐像素复刻 V13）
 *  节点10个，无"机械损耗"
 * ═══════════════════════════════════════════════════════════════ */

/** 节点值 — 与截图完全一致 */
const NODE_VAL: Record<string, number> = {
  '电池输出': 45.2,
  '逆变器':   42.9,
  '驱动电机': 42.1,
  '传动系统': 38.7,
  '轮端输出': 36.8,
  '再生回收':  5.4,
  '电机损耗':  3.3,
  '空调系统':  3.6,
  '低压附件':  1.6,
  '电池损耗':  2.3,
};

/** 节点层级 — 控制桑基图列布局（与 V13 截图一致） */
const DEPTH: Record<string, number> = {
  '电池输出': 0,
  '逆变器':   1,
  '电池损耗': 1,
  '驱动电机': 2,
  '空调系统': 2,
  '低压附件': 2,
  '传动系统': 3,
  '电机损耗': 3,
  '再生回收': 3,
  '轮端输出': 4,
};

/** 颜色 — 精确匹配截图 */
const CLR: Record<string, string> = {
  '电池输出': '#4472c4',
  '逆变器':   '#5b9bd5',
  '驱动电机': '#7ab8e8',
  '传动系统': '#70ad47',
  '轮端输出': '#2e7d32',
  '再生回收': '#17a2b8',
  '电机损耗': '#d9534f',
  '空调系统': '#f0ad4e',
  '低压附件': '#e6a23c',
  '电池损耗': '#e15759',
};

/** 链接 — 能量守恒精确计算 */
const LINKS_RAW = [
  { s: '电池输出', t: '逆变器',   v: 42.9 },
  { s: '电池输出', t: '电池损耗', v: 2.3  },
  { s: '逆变器',   t: '驱动电机', v: 37.7 }, // 42.9 - 3.6 - 1.6
  { s: '逆变器',   t: '空调系统', v: 3.6  },
  { s: '逆变器',   t: '低压附件', v: 1.6  },
  { s: '驱动电机', t: '传动系统', v: 38.7 },
  { s: '驱动电机', t: '电机损耗', v: 3.3  },
  { s: '传动系统', t: '轮端输出', v: 33.3 }, // 38.7 - 5.4
  { s: '传动系统', t: '再生回收', v: 5.4  },
];

/* ═══════════════════════════════════════════════════════════════ */

export default function VehicleEnergy() {
  const [loading, setLoading] = useState(true);
  const [powerType, setPowerType] = useState('全部');
  const [dayWeek, setDayWeek] = useState('日');
  const chartRef = useRef<any>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(t);
  }, []);

  /* ── 模块数据 ── */
  const moduleData = [
    { name: '驱动电机', energy: randomBetween(15, 25), color: '#3b82f6' },
    { name: '空调系统', energy: randomBetween(5, 12), color: '#f59e0b' },
    { name: '低压附件', energy: randomBetween(2, 6), color: '#6b7280' },
    { name: '逆变器损耗', energy: randomBetween(1, 4), color: '#10b981' },
    { name: '电池损耗', energy: randomBetween(1, 3), color: '#ef4444' },
  ];
  const totalEnergy = moduleData.reduce((s, m) => s + m.energy, 0);
  const tableData = moduleData.map(m => ({ ...m, percent: ((m.energy / totalEnergy) * 100).toFixed(1) }));
  const barData = tableData.map(m => ({ name: m.name, 耗电量: Math.round(m.energy * 100) / 100 }));

  /* ── 桑基图配置 — 精确匹配 V13 ── */
  const option = {
    tooltip: {
      trigger: 'item',
      confine: true,
      backgroundColor: 'rgba(255,255,255,0.96)',
      borderColor: '#e8ecf1',
      borderWidth: 1,
      textStyle: { color: '#2e3440', fontSize: 12 },
      extraCssText: 'box-shadow: 0 8px 24px rgba(0,0,0,0.08); border-radius: 10px; padding: 12px 16px;',
      formatter: (params: any) => {
        if (params.dataType === 'node') {
          return `<div style="font-weight:700;font-size:14px;margin-bottom:6px;color:${params.color}">${params.name}</div>`
               + `<div style="font-size:13px;color:#4c566a;font-weight:600">${params.value} kWh</div>`;
        }
        return `<div style="font-weight:600;margin-bottom:4px;color:#2e3440">能量流</div>`
             + `<span style="color:#7b88a1">${params.data.source}</span> <span style="color:#aab4c7">→</span> <span style="color:#7b88a1">${params.data.target}</span>`
             + `<div style="font-weight:600;margin-top:6px;color:#2e3440;font-size:13px">${params.data.value} kWh</div>`;
      },
    },
    animationDurationUpdate: 800,
    animationEasingUpdate: 'cubicInOut',
    series: [{
      type: 'sankey',
      layout: 'none',
      emphasis: { focus: 'adjacency', blurScope: 'global' },
      data: Object.keys(NODE_VAL).map(name => {
        const c = CLR[name];
        const v = NODE_VAL[name];
        return {
          name,
          value: v,
          depth: DEPTH[name],
          itemStyle: {
            color: c,
            borderWidth: 0,
            borderRadius: 5,
            shadowBlur: 10,
            shadowColor: c + '25',
            shadowOffsetX: 0,
            shadowOffsetY: 3,
          },
          label: {
            color: '#ffffff',
            fontSize: 10,
            fontWeight: 600,
            formatter: `{name|${name}}\n{val|${v} kWh}`,
            rich: {
              name: { fontSize: 10, fontWeight: 600, color: '#ffffff', lineHeight: 15, padding: [0, 1] },
              val:  { fontSize: 9, fontWeight: 400, color: 'rgba(255,255,255,0.85)', lineHeight: 13, padding: [0, 1] },
            },
          },
        };
      }),
      links: LINKS_RAW.map(l => ({
        source: l.s,
        target: l.t,
        value: l.v,
        lineStyle: {
          color: CLR[l.s] || '#94a3b8',
          opacity: 0.28,
          curveness: 0.45,
        },
      })),
      lineStyle: {
        color: 'source',
        curveness: 0.5,
        opacity: 0.35,
      },
      itemStyle: {
        borderWidth: 0,
        borderRadius: 4,
      },
      label: {
        color: '#ffffff',
        fontSize: 10,
        fontWeight: 600,
      },
      nodeGap: 12,
      nodeWidth: 24,
      top: 14,
      bottom: 14,
      left: 16,
      right: 16,
    }],
  };

  /* ── 导出 ── */
  const exportChart = useCallback((type: 'png' | 'svg') => {
    const inst = chartRef.current;
    if (!inst) return;
    const canvas = canvasRef.current;
    if (canvas) canvas.style.display = 'none';
    const url = inst.getDataURL({ type, pixelRatio: type === 'png' ? 2 : 1, backgroundColor: '#ffffff' });
    if (canvas) canvas.style.display = 'block';
    const a = document.createElement('a');
    a.href = url;
    a.download = `能量流全链路桑基图.${type}`;
    a.click();
  }, []);

  /* ── 图表就绪 ── */
  const onReady = useCallback((instance: any) => {
    chartRef.current = instance;
    setTimeout(() => startFlow(instance), 1400);
  }, []);

  /* ═══════════════════ Canvas 流光粒子 ═══════════════════ */

  function startFlow(chartInstance: any) {
    if (animRef.current) cancelAnimationFrame(animRef.current);

    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const rect = wrap.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    try {
      const model = chartInstance.getModel();
      const sm = model.getSeriesByIndex(0);
      if (!sm) return;

      const graph = sm.getGraph();
      const cs = sm.coordinateSystem;
      if (!graph || !cs) return;

      interface P { pts: [number, number][]; color: string; speed: number; len: number }
      const paths: P[] = [];

      (graph.edges || []).forEach((edge: any) => {
        const ly = edge.getLayout?.() || {};
        const raw = ly.points || [];
        if (raw.length < 2) return;

        const pts: [number, number][] = [];
        for (let i = 0; i < raw.length; i++) {
          const p = cs.dataToPoint?.(raw[i]);
          if (p) pts.push([p[0], p[1]]);
        }
        if (pts.length < 2) return;

        let len = 0;
        for (let i = 1; i < pts.length; i++) {
          const dx = pts[i][0] - pts[i - 1][0];
          const dy = pts[i][1] - pts[i - 1][1];
          len += Math.sqrt(dx * dx + dy * dy);
        }

        const rd = edge.data?.data || {};
        const src = rd.source || '';
        const color = CLR[src] || '#94a3b8';

        paths.push({ pts, color, speed: (len / 130) || 1, len: len || 1 });
      });

      if (paths.length === 0) return;

      interface Dot { pathIdx: number; dist: number; size: number }
      const dots: Dot[] = [];

      paths.forEach((p, i) => {
        const n = Math.min(3, Math.max(1, Math.ceil(p.len / 150)));
        for (let j = 0; j < n; j++) {
          dots.push({ pathIdx: i, dist: (j / n) * p.len, size: Math.max(2.2, Math.min(3.2, p.len / 90)) });
        }
      });

      const ease = (t: number) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      const draw = () => {
        ctx.clearRect(0, 0, rect.width, rect.height);

        dots.forEach(d => {
          const p = paths[d.pathIdx];
          if (!p) return;

          d.dist += p.speed;
          if (d.dist >= p.len) d.dist = 0;

          const progress = d.dist / p.len;
          const eased = ease(progress);
          let remain = eased * p.len;
          let segIdx = 0, segRatio = 0;

          for (let j = 1; j < p.pts.length; j++) {
            const dx = p.pts[j][0] - p.pts[j - 1][0];
            const dy = p.pts[j][1] - p.pts[j - 1][1];
            const sl = Math.sqrt(dx * dx + dy * dy);
            if (remain <= sl || j === p.pts.length - 1) { segIdx = j - 1; segRatio = sl > 0 ? remain / sl : 0; break; }
            remain -= sl;
          }

          const a = p.pts[segIdx], b = p.pts[segIdx + 1] || a;
          const x = a[0] + (b[0] - a[0]) * segRatio;
          const y = a[1] + (b[1] - a[1]) * segRatio;

          let alpha = 1;
          if (progress < 0.04) alpha = progress / 0.04;
          else if (progress > 0.96) alpha = (1 - progress) / 0.04;

          ctx.save();
          ctx.globalAlpha = alpha;

          // 外层光晕
          const g = ctx.createRadialGradient(x, y, 0, x, y, d.size + 8);
          g.addColorStop(0, p.color + '30');
          g.addColorStop(1, p.color + '00');
          ctx.beginPath(); ctx.arc(x, y, d.size + 8, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();

          // 中层
          ctx.beginPath(); ctx.arc(x, y, d.size + 3, 0, Math.PI * 2);
          ctx.fillStyle = p.color + '50'; ctx.fill();

          // 核心白点
          ctx.beginPath(); ctx.arc(x, y, d.size, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.color;
          ctx.fill();

          ctx.restore();
        });

        animRef.current = requestAnimationFrame(draw);
      };

      animRef.current = requestAnimationFrame(draw);
    } catch { /* 静默 */ }
  }

  useEffect(() => () => { if (animRef.current) cancelAnimationFrame(animRef.current); }, []);

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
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
            <label className="text-xs text-gray-500 mb-1 block">时间范围</label>
            <TimeFilter onQuery={() => { setLoading(true); setTimeout(() => setLoading(false), 700); }} />
          </div>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">查询</Button>
        </CardContent>
      </Card>

      {loading ? <PageSkeleton /> : (
        <>
          {/* 桑基图 — 精确复刻 V13 */}
          <Card className="border-gray-200 shadow-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-md bg-[#4472c4] flex items-center justify-center shadow-sm">
                    <Grid3x3 className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-bold text-gray-900 tracking-tight">能量输入→损耗→输出 全链路桑基图</CardTitle>
                    <p className="text-xs text-gray-400 mt-0.5">智能服务平台 – 车辆能耗分析</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => exportChart('png')}>导出 PNG</Button>
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => exportChart('svg')}>导出 SVG</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative pt-0">
              <div ref={wrapRef} className="relative" style={{ height: 360 }}>
                <ReactEChartsCore
                  echarts={echarts}
                  option={option}
                  style={{ height: '100%', width: '100%' }}
                  onChartReady={onReady}
                />
                <canvas
                  ref={canvasRef}
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
                />
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard title="整车能量流动态分解模型图">
              <div className="flex justify-end mb-2 gap-2">
                <Button size="sm" variant={dayWeek === '日' ? 'default' : 'outline'} onClick={() => setDayWeek('日')}>日</Button>
                <Button size="sm" variant={dayWeek === '周' ? 'default' : 'outline'} onClick={() => setDayWeek('周')}>周</Button>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="耗电量" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="各模块能耗数据精确统计">
              <div className="overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>模块名称</TableHead>
                      <TableHead>耗电量(kWh)</TableHead>
                      <TableHead>占比(%)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tableData.map(row => (
                      <TableRow key={row.name}>
                        <TableCell className="font-medium">{row.name}</TableCell>
                        <TableCell>{row.energy.toFixed(2)}</TableCell>
                        <TableCell>{row.percent}%</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="mt-2 text-sm font-semibold text-gray-700">总耗电量: {totalEnergy.toFixed(2)} kWh</div>
              </div>
            </ChartCard>
          </div>
        </>
      )}
    </div>
  );
}