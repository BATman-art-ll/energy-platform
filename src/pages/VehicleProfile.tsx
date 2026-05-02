import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import ChartCard from '@/components/ChartCard';
import EmptyState from '@/components/EmptyState';
import {
  generateLifecycleData,
  generatePeriodData,
} from '@/data/mock';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend, ScatterChart, Scatter, ZAxis,
} from 'recharts';
import { Download, Info } from 'lucide-react';

type TimeType = '生命周期' | '某一时间段';

const PERIOD_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#84cc16', '#d946ef'];
const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

/* ─── 小型指标卡片 ─── */
function MetricCard({ title, value, unit, loading }: { title: string; value: string | number; unit?: string; loading?: boolean }) {
  if (loading) return <Skeleton className="h-20 w-full rounded-xl" />;
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm">
      <p className="text-xs text-gray-500 mb-1 truncate">{title}</p>
      <div className="flex items-baseline gap-1">
        <span className="text-lg font-bold text-gray-900">{value}</span>
        {unit && <span className="text-xs text-gray-500">{unit}</span>}
      </div>
    </div>
  );
}

/* ─── 分组标题 ─── */
function SectionTitle({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <div className="w-1 h-5 bg-blue-600 rounded-full" />
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
    </div>
  );
}

export default function VehicleProfile() {
  const [loading, setLoading] = useState(false);
  const [timeType, setTimeType] = useState<TimeType>('某一时间段');
  const [vin, setVin] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [hasData, setHasData] = useState(true);

  const [lifecycleData, setLifecycleData] = useState(generateLifecycleData());
  const [periodData, setPeriodData] = useState(generatePeriodData());

  const handleQuery = () => {
    if (!vin.trim()) { setHasData(false); return; }
    setLoading(true);
    setHasData(true);
    setTimeout(() => {
      setLifecycleData(generateLifecycleData());
      setPeriodData(generatePeriodData());
      setLoading(false);
    }, 600);
  };

  const handleReset = () => {
    setVin('');
    setStartDate('');
    setEndDate('');
    setHasData(true);
  };

  const fillPeriod = (type: string) => {
    const now = new Date();
    let s = new Date(now);
    let e = new Date(now);
    switch (type) {
      case '日': s.setDate(s.getDate() - 1); break;
      case '周': s.setDate(s.getDate() - 7); break;
      case '月': s.setMonth(s.getMonth() - 1); break;
      case '季度': s.setMonth(s.getMonth() - 3); break;
      case '年': s.setFullYear(s.getFullYear() - 1); break;
    }
    const pad = (n: number) => String(n).padStart(2, '0');
    setStartDate(`${s.getFullYear()}-${pad(s.getMonth() + 1)}-${pad(s.getDate())}T${pad(s.getHours())}:${pad(s.getMinutes())}`);
    setEndDate(`${e.getFullYear()}-${pad(e.getMonth() + 1)}-${pad(e.getDate())}T${pad(e.getHours())}:${pad(e.getMinutes())}`);
  };

  return (
    <div className="space-y-4">
      {/* ─── 筛选区 ─── */}
      <Card className="border-gray-200 shadow-sm">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-wrap gap-3 items-end">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">时间类型</label>
              <div className="flex rounded-lg border overflow-hidden">
                {(['某一时间段', '生命周期'] as TimeType[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTimeType(t)}
                    className={`px-4 py-2 text-sm font-medium transition-colors ${
                      timeType === t
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-500 mb-1 block">VIN <span className="text-red-500">*</span></label>
              <Input
                placeholder="支持模糊搜索"
                value={vin}
                onChange={(e) => setVin(e.target.value)}
                className="w-48"
              />
            </div>

            <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={handleQuery}>查询</Button>
            <Button size="sm" variant="outline" onClick={handleReset}>重置</Button>
            <Button size="sm" variant="outline" className="ml-auto"><Download className="w-3.5 h-3.5 mr-1" />导出全部数据(Excel)</Button>
          </div>

          {/* 某一时间段额外控件 */}
          {timeType === '某一时间段' && (
            <div className="flex flex-wrap gap-3 items-end">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">开始时间 <span className="text-gray-400">(精确到分钟)</span></label>
                <Input type="datetime-local" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-56 text-sm" />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">结束时间 <span className="text-gray-400">(精确到分钟)</span></label>
                <Input type="datetime-local" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-56 text-sm" />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">快捷周期</label>
                <div className="flex gap-1">
                  {['日', '周', '月', '季度', '年'].map((p) => (
                    <Button key={p} size="sm" variant="outline" className="h-8 px-2 text-xs" onClick={() => fillPeriod(p)}>{p}</Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 生命周期提示 */}
          {timeType === '生命周期' && (
            <div className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 rounded-lg px-3 py-2">
              <Info className="w-4 h-4 flex-shrink-0" />
              <span>生命周期数据为车辆从首次上电至今的累计值</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ─── 空状态 ─── */}
      {!hasData && <EmptyState message="当前VIN在选定时间范围内无数据，请调整筛选条件" />}

      {/* ═══════════════════════ 生命周期视图 ═══════════════════════ */}
      {hasData && timeType === '生命周期' && (
        <div className="space-y-6">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
            </div>
          ) : (
            <>
              {/* 分组1：基础累计值 */}
              <section>
                <SectionTitle title="基础累计值" />
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  <MetricCard title="生命周期总里程" value={lifecycleData.totalMileage.toLocaleString()} unit="km" />
                  <MetricCard title="生命周期总放电量" value={lifecycleData.totalDischarge} unit="kWh" />
                  <MetricCard title="生命周期总回收量" value={lifecycleData.totalRecovery} unit="kWh" />
                  <MetricCard title="生命周期总耗电量" value={lifecycleData.totalConsumption} unit="kWh" />
                  <MetricCard title="生命周期总电耗" value={lifecycleData.totalEnergyPerKm} unit="kWh/km" />
                  <MetricCard title="生命周期驱动电耗" value={lifecycleData.driveEnergyPerKm} unit="kWh/km" />
                  <MetricCard title="生命周期回收率" value={lifecycleData.recoveryRate} unit="%" />
                  <MetricCard title="生命周期发电量" value={lifecycleData.totalGeneration} unit="kWh" />
                  <MetricCard title="生命周期耗油量" value={lifecycleData.totalFuelConsumption} unit="L" />
                  <MetricCard title="生命周期油电比" value={lifecycleData.fuelElectricRatio} />
                </div>
              </section>

              {/* 分组2：电机与附件累计耗电量 */}
              <section>
                <SectionTitle title="电机与附件累计耗电量" />
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  <MetricCard title="驱动电机1放电量" value={lifecycleData.motor1Discharge} unit="kWh" />
                  <MetricCard title="驱动电机1回收电量" value={lifecycleData.motor1Recovery} unit="kWh" />
                  <MetricCard title="驱动电机2放电量" value={lifecycleData.motor2Discharge} unit="kWh" />
                  <MetricCard title="驱动电机2回收电量" value={lifecycleData.motor2Recovery} unit="kWh" />
                  <MetricCard title="油泵耗电量" value={lifecycleData.oilPumpConsumption} unit="kWh" />
                  <MetricCard title="气泵耗电量" value={lifecycleData.airPumpConsumption} unit="kWh" />
                  <MetricCard title="DCDC耗电量" value={lifecycleData.dcdcConsumption} unit="kWh" />
                  <MetricCard title="驾驶室空调耗电量" value={lifecycleData.cabAirConditioning} unit="kWh" />
                  <MetricCard title="驾驶室PTC耗电量" value={lifecycleData.cabPtc} unit="kWh" />
                  <MetricCard title="电池水冷机组耗电量" value={lifecycleData.batteryCooling} unit="kWh" />
                  <MetricCard title="电池PTC耗电量" value={lifecycleData.batteryPtc} unit="kWh" />
                  <MetricCard title="上装耗电量" value={lifecycleData.superstructure} unit="kWh" />
                </div>
              </section>

              {/* 分组3：电耗分布图 */}
              <ChartCard title="生命周期电耗分布图" onExport={() => {}}>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={lifecycleData.componentDistribution} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" unit=" kWh/km" />
                    <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} width={90} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </>
          )}
        </div>
      )}

      {/* ═══════════════════════ 某一时间段视图 ═══════════════════════ */}
      {hasData && timeType === '某一时间段' && (
        <div className="space-y-6">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {Array.from({ length: 16 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
            </div>
          ) : (
            <>
              {/* 第一部分：基础能耗指标 */}
              <section>
                <SectionTitle title="基础能耗指标" />
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  <MetricCard title="里程" value={periodData.mileage.toLocaleString()} unit="km" />
                  <MetricCard title="总耗电量" value={periodData.totalConsumption} unit="kWh" />
                  <MetricCard title="总驱动耗电量" value={periodData.totalDriveConsumption} unit="kWh" />
                  <MetricCard title="总回收电量" value={periodData.totalRecovery} unit="kWh" />
                  <MetricCard title="电耗" value={periodData.energyPerKm} unit="kWh/km" />
                  <MetricCard title="驱动电耗" value={periodData.driveEnergyPerKm} unit="kWh/km" />
                  <MetricCard title="回收比" value={periodData.recoveryRatio} unit="%" />
                  <MetricCard title="电机电耗" value={periodData.motorEnergyPerKm} unit="kWh/km" />
                  <MetricCard title="油泵电耗" value={periodData.oilPumpEnergyPerKm} unit="kWh/km" />
                  <MetricCard title="气泵电耗" value={periodData.airPumpEnergyPerKm} unit="kWh/km" />
                  <MetricCard title="DCDC电耗" value={periodData.dcdcEnergyPerKm} unit="kWh/km" />
                  <MetricCard title="驾驶室空调电耗" value={periodData.cabAcEnergyPerKm} unit="kWh/km" />
                  <MetricCard title="驾驶室PTC电耗" value={periodData.cabPtcEnergyPerKm} unit="kWh/km" />
                  <MetricCard title="电池水冷机组电耗" value={periodData.batteryCoolingEnergyPerKm} unit="kWh/km" />
                  <MetricCard title="电池PTC电耗" value={periodData.batteryPtcEnergyPerKm} unit="kWh/km" />
                  <MetricCard title="上装电耗" value={periodData.superstructureEnergyPerKm} unit="kWh/km" />
                  <MetricCard title="电耗误差" value={periodData.energyError} unit="kWh/km" />
                </div>
              </section>

              {/* 第二部分：电池与SOC */}
              <section>
                <SectionTitle title="电池与SOC" />
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                  <MetricCard title="电池电量" value={periodData.batteryRated} unit="kWh" />
                  <MetricCard title="电池总耗电量" value={periodData.batteryTotalConsumption} unit="kWh" />
                  <MetricCard title="开始SOC" value={periodData.startSoc} unit="%" />
                  <MetricCard title="结束SOC" value={periodData.endSoc} unit="%" />
                  <MetricCard title="消耗SOC" value={periodData.consumedSoc} unit="%" />
                  <MetricCard title="SOC计算耗电量" value={periodData.socCalculatedConsumption} unit="kWh" />
                  <MetricCard title="SOC计算减积分算" value={periodData.socCalculatedDiff} unit="kWh" />
                  <MetricCard title="SOH" value={periodData.soh} unit="%" />
                </div>
              </section>

              {/* 第三部分：电机与功率 */}
              <section>
                <SectionTitle title="电机与功率" />
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  <MetricCard title="电池放电量" value={periodData.batteryDischarge} unit="kWh" />
                  <MetricCard title="电池充电量" value={periodData.batteryCharge} unit="kWh" />
                  <MetricCard title="电机总耗电量" value={periodData.motorTotalConsumption} unit="kWh" />
                  <MetricCard title="电机驱动电量" value={periodData.motorDrive} unit="kWh" />
                  <MetricCard title="电机回收电量" value={periodData.motorRecovery} unit="kWh" />
                </div>
              </section>

              {/* 第四部分：车速与驾驶行为 */}
              <section>
                <SectionTitle title="车速与驾驶行为" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <MetricCard title="平均车速" value={periodData.avgSpeed} unit="km/h" />
                  <MetricCard title="非0平均车速" value={periodData.nonZeroAvgSpeed} unit="km/h" />
                  <MetricCard title="启停次数" value={periodData.stopStartCount} />
                  <MetricCard title="每公里启停次数" value={periodData.stopsPerKm} />
                </div>
              </section>

              {/* 第五部分：驾驶工况占比 */}
              <section>
                <SectionTitle title="驾驶工况占比" />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {[
                      { label: '驱动占比', value: periodData.driveRatio },
                      { label: '滑行占比', value: periodData.coastRatio },
                      { label: '仅刹车制动占比', value: periodData.brakeOnlyRatio },
                      { label: '仅辅助制动占比', value: periodData.auxBrakeOnlyRatio },
                      { label: '踩制动+辅助制动占比', value: periodData.brakePlusAuxRatio },
                      { label: '纯电制动占比', value: periodData.pureElectricBrakeRatio },
                      { label: '气制动介入占比', value: periodData.airBrakeRatio },
                    ].map((item) => (
                      <div key={item.label} className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm">
                        <p className="text-xs text-gray-500 mb-1">{item.label}</p>
                        <p className="text-lg font-bold text-gray-900">{item.value}%</p>
                        <div className="w-full h-1.5 bg-gray-100 rounded-full mt-1.5">
                          <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${Math.min(100, item.value)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <ChartCard title="驾驶工况占比" className="h-full">
                    <ResponsiveContainer width="100%" height={260}>
                      <PieChart>
                        <Pie
                          data={[
                            { name: '驱动', value: periodData.driveRatio },
                            { name: '滑行', value: periodData.coastRatio },
                            { name: '仅刹车', value: periodData.brakeOnlyRatio },
                            { name: '仅辅助制动', value: periodData.auxBrakeOnlyRatio },
                            { name: '制动+辅助', value: periodData.brakePlusAuxRatio },
                            { name: '纯电制动', value: periodData.pureElectricBrakeRatio },
                            { name: '气制动', value: periodData.airBrakeRatio },
                          ]}
                          cx="50%" cy="50%" outerRadius={90} dataKey="value" label
                        >
                          {PIE_COLORS.map((c, i) => <Cell key={i} fill={c} />)}
                        </Pie>
                        <Legend />
                        <Tooltip formatter={(v: number) => `${v}%`} />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartCard>
                </div>
              </section>

              {/* 第六部分：制动开度 */}
              <section>
                <SectionTitle title="制动开度相关" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <MetricCard title="平均制动开度" value={periodData.avgBrakeOpening} unit="%" />
                  <MetricCard title="平均纯电制动开度" value={periodData.avgPureElectricBrakeOpening} unit="%" />
                  <MetricCard title="平均气制动介入时刻开度" value={periodData.avgAirBrakeTriggerOpening} unit="%" />
                  <MetricCard title="平均气制动介入开度" value={periodData.avgAirBrakeOpening} unit="%" />
                </div>
              </section>

              {/* 第七部分：辅助制动档位分布 */}
              <ChartCard title="辅助制动作用分布占比" onExport={() => {}}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={periodData.auxBrakeDistribution}
                        cx="50%" cy="50%" outerRadius={90} dataKey="value" label
                      >
                        {PERIOD_COLORS.slice(0, 5).map((c, i) => <Cell key={i} fill={c} />)}
                      </Pie>
                      <Legend />
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-col justify-center gap-2">
                    {periodData.auxBrakeDistribution.map((d) => (
                      <div key={d.name} className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">{d.name}</span>
                        <span className="font-semibold">{d.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </ChartCard>

              {/* 第八部分：图表区 */}
              <section>
                <SectionTitle title="图表分析" />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* 1. 电耗分布图 */}
                  <ChartCard title="电耗分布图" onExport={() => {}}>
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={periodData.componentEnergyDistribution} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" unit=" kWh" />
                        <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={80} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartCard>

                  {/* 2. 车速分布图 */}
                  <ChartCard title="车速分布图" onExport={() => {}}>
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={periodData.speedDistribution}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" unit=" km/h" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartCard>

                  {/* 3. 车速曲线 */}
                  <ChartCard title="车速曲线" onExport={() => {}}>
                    <ResponsiveContainer width="100%" height={260}>
                      <LineChart data={periodData.speedCurve}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" tick={{ fontSize: 9 }} interval={4} />
                        <YAxis unit=" km/h" />
                        <Tooltip />
                        <Line type="monotone" dataKey="speed" stroke="#3b82f6" strokeWidth={1.5} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartCard>

                  {/* 4. 电机扭矩曲线 */}
                  <ChartCard title="电机扭矩曲线" onExport={() => {}}>
                    <ResponsiveContainer width="100%" height={260}>
                      <LineChart data={periodData.torqueCurve}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" tick={{ fontSize: 9 }} interval={4} />
                        <YAxis unit=" N·m" />
                        <Tooltip />
                        <Line type="monotone" dataKey="torque" stroke="#f59e0b" strokeWidth={1.5} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartCard>

                  {/* 5. 电机功率曲线 */}
                  <ChartCard title="电机功率曲线" onExport={() => {}}>
                    <ResponsiveContainer width="100%" height={260}>
                      <LineChart data={periodData.powerCurve}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" tick={{ fontSize: 9 }} interval={4} />
                        <YAxis unit=" kW" />
                        <Tooltip />
                        <Line type="monotone" dataKey="power" stroke="#ef4444" strokeWidth={1.5} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartCard>

                  {/* 6. 电池能力曲线 */}
                  <ChartCard title="电池能力曲线" onExport={() => {}}>
                    <ResponsiveContainer width="100%" height={260}>
                      <LineChart data={periodData.batteryPowerCurve}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" tick={{ fontSize: 9 }} interval={4} />
                        <YAxis unit=" kW" />
                        <Tooltip />
                        <Line type="monotone" dataKey="power" stroke="#8b5cf6" strokeWidth={1.5} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartCard>

                  {/* 7. 电池SOC曲线 */}
                  <ChartCard title="电池SOC曲线" onExport={() => {}}>
                    <ResponsiveContainer width="100%" height={260}>
                      <LineChart data={periodData.socCurve}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" tick={{ fontSize: 9 }} interval={4} />
                        <YAxis unit=" %" domain={[0, 100]} />
                        <Tooltip />
                        <Line type="monotone" dataKey="soc" stroke="#10b981" strokeWidth={1.5} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartCard>

                  {/* 8. 电池温度曲线 */}
                  <ChartCard title="电池温度曲线" onExport={() => {}}>
                    <ResponsiveContainer width="100%" height={260}>
                      <LineChart data={periodData.tempCurve}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" tick={{ fontSize: 9 }} interval={4} />
                        <YAxis unit=" ℃" />
                        <Tooltip />
                        <Line type="monotone" dataKey="temp" stroke="#f97316" strokeWidth={1.5} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartCard>

                  {/* 9. 制动踏板开度分布 */}
                  <ChartCard title="制动踏板开度分布" onExport={() => {}}>
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={periodData.brakeOpeningDistribution}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#ef4444" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartCard>

                  {/* 10. 油门踏板开度分布 */}
                  <ChartCard title="油门踏板开度分布" onExport={() => {}}>
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={periodData.throttleDistribution}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartCard>

                  {/* 11. 电机温度分布 */}
                  <ChartCard title="电机温度分布" onExport={() => {}}>
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={periodData.motorTempDistribution}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartCard>

                  {/* 12. 各档位占比 + 电机工作点散点图 */}
                  <ChartCard title="各档位占比" onExport={() => {}}>
                    <ResponsiveContainer width="100%" height={260}>
                      <PieChart>
                        <Pie
                          data={periodData.gearTimeDistribution}
                          cx="50%" cy="50%" outerRadius={90} dataKey="value" label
                        >
                          {PERIOD_COLORS.map((c, i) => <Cell key={i} fill={c} />)}
                        </Pie>
                        <Legend />
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartCard>

                  <ChartCard title="电机工作点分布（转速-扭矩-效率）" onExport={() => {}}>
                    <ResponsiveContainer width="100%" height={260}>
                      <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="rpm" name="转速" unit=" rpm" type="number" />
                        <YAxis dataKey="torque" name="扭矩" unit=" N·m" type="number" />
                        <ZAxis dataKey="efficiency" range={[50, 400]} name="效率" />
                        <Tooltip cursor={{ strokeDasharray: '3 3' }} formatter={(value: any, name: any) => [value, name]} />
                        <Scatter data={periodData.motorWorkPoints} fill="#3b82f6" />
                      </ScatterChart>
                    </ResponsiveContainer>
                  </ChartCard>
                </div>
              </section>
            </>
          )}
        </div>
      )}
    </div>
  );
}
