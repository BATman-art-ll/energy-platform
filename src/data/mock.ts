// Mock data for 能耗研发决策支持平台

export const models = ['云凤凰', '电凤凰', '电麒麟', '火凤凰'];
export const regions = ['华东', '华南', '华北', '西南'];
export const powerTypes = ['纯电', '增程'];

// 12个车系
export const seriesList = [
  '纯电动洗扫车充电版',
  '电凤凰充电版',
  '电凤凰换电版',
  '电金刚充电版',
  '电金刚换电版',
  '翼开启厢式充电版',
  '电麒麟充电版',
  '电麒麟港口充电版',
  '电麒麟换电版',
  '电骁龙纯电版',
  '电骁龙换电版',
  '云凤凰',
] as const;

export const seriesBaseEnergy: Record<string, number> = {
  '纯电动洗扫车充电版': 95,
  '电凤凰充电版': 82,
  '电凤凰换电版': 80,
  '电金刚充电版': 110,
  '电金刚换电版': 108,
  '翼开启厢式充电版': 88,
  '电麒麟充电版': 68,
  '电麒麟港口充电版': 72,
  '电麒麟换电版': 66,
  '电骁龙纯电版': 78,
  '电骁龙换电版': 76,
  '云凤凰': 75,
};

export const roadTypes = ['高速', '主干', '乡道', '城区'];
export const loadStates = ['空载', '半载', '满载'];
export const chargingTypes = ['快充', '慢充'];
export const alertTypes = ['小电池亏电', '智能补电', '能耗异常', '维保提醒', '故障提醒', '电池保养提醒', '制动气路低压', '用车指导', '用车建议'];

export const modelBaseEnergy: Record<string, number> = {
  '云凤凰': 75,
  '电凤凰': 82,
  '电麒麟': 68,
  '火凤凰': 125,
};

export function randomBetween(min: number, max: number) {
  return Math.round((min + Math.random() * (max - min)) * 100) / 100;
}

export function generateDateRange(days: number): string[] {
  const dates: string[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}

export function generateMockVehicles(count: number) {
  const vehicles = [];
  for (let i = 0; i < count; i++) {
    const model = models[i % models.length];
    const region = regions[i % regions.length];
    const power = powerTypes[i % powerTypes.length];
    const base = modelBaseEnergy[model];
    vehicles.push({
      vin: `VIN${String(i + 1).padStart(6, '0')}`,
      model,
      region,
      powerType: power,
      avgEnergy: randomBetween(base * 0.85, base * 1.25),
      maxEnergy: randomBetween(base * 1.1, base * 1.4),
      minEnergy: randomBetween(base * 0.6, base * 0.9),
      online: i % 7 !== 0,
      totalMileage: randomBetween(1000, 50000),
    });
  }
  return vehicles;
}

export function generateDailyData(days: number, baseValue: number, variance: number) {
  const dates = generateDateRange(days);
  return dates.map(date => ({
    date,
    value: Math.round((baseValue + randomBetween(-variance, variance)) * 100) / 100,
  }));
}

export function generateTrendData(days: number, baseValue: number) {
  const dates = generateDateRange(days);
  return dates.map((date, i) => {
    const trend = Math.sin(i / 5) * 5;
    const noise = randomBetween(-3, 3);
    return {
      date,
      value: Math.round((baseValue + trend + noise) * 100) / 100,
    };
  });
}

export function generateRegionData() {
  return regions.map(region => ({
    region,
    '云凤凰': randomBetween(70, 80),
    '电凤凰': randomBetween(78, 88),
    '电麒麟': randomBetween(64, 72),
    '火凤凰': randomBetween(118, 132),
  }));
}

export function generateTripData(vin: string, days: number) {
  const trips = [];
  const dates = generateDateRange(days);
  for (const date of dates) {
    const count = Math.floor(randomBetween(2, 8));
    for (let i = 0; i < count; i++) {
      const distance = randomBetween(5, 120);
      const duration = Math.floor(distance / randomBetween(20, 60) * 60);
      const energy = randomBetween(distance * 0.12, distance * 0.25);
      const avgLoad = randomBetween(2, 25);
      const brakeEnergy = randomBetween(distance * 0.3, distance * 0.6);
      const recoverEnergy = randomBetween(brakeEnergy * 0.25, brakeEnergy * 0.55);
      const recoverEfficiency = Math.round((recoverEnergy / brakeEnergy) * 1000) / 10;
      trips.push({
        id: `${date}-${i}`,
        vin,
        startTime: `${date} ${String(Math.floor(randomBetween(6, 22))).padStart(2, '0')}:${String(Math.floor(randomBetween(0, 59))).padStart(2, '0')}`,
        endTime: `${date} ${String(Math.floor(randomBetween(6, 22))).padStart(2, '0')}:${String(Math.floor(randomBetween(0, 59))).padStart(2, '0')}`,
        distance: Math.round(distance * 100) / 100,
        duration,
        energy: Math.round(energy * 100) / 100,
        avgEnergy: Math.round((energy / distance * 100) * 100) / 100,
        avgLoad: Math.round(avgLoad * 10) / 10,
        brakeEnergy: Math.round(brakeEnergy * 100) / 100,
        recoverEnergy: Math.round(recoverEnergy * 100) / 100,
        recoverEfficiency,
        hasAbnormal: Math.random() > 0.85,
      });
    }
  }
  return trips.sort((a, b) => b.startTime.localeCompare(a.startTime));
}

export function generateChargingRecords(days: number) {
  const records = [];
  const dates = generateDateRange(days);
  for (const date of dates) {
    const count = Math.floor(randomBetween(3, 10));
    for (let i = 0; i < count; i++) {
      const preSoc = Math.floor(randomBetween(10, 80));
      const postSoc = Math.min(100, preSoc + Math.floor(randomBetween(20, 60)));
      const type = Math.random() > 0.4 ? '快充' : '慢充';
      records.push({
        id: `${date}-${i}`,
        startTime: `${date} ${String(Math.floor(randomBetween(0, 23))).padStart(2, '0')}:${String(Math.floor(randomBetween(0, 59))).padStart(2, '0')}`,
        endTime: `${date} ${String(Math.floor(randomBetween(0, 23))).padStart(2, '0')}:${String(Math.floor(randomBetween(0, 59))).padStart(2, '0')}`,
        location: `充电站${Math.floor(randomBetween(1, 20))}`,
        preSoc,
        postSoc,
        amount: Math.round(randomBetween(10, 60) * 100) / 100,
        duration: Math.floor(randomBetween(30, 180)),
        power: type === '快充' ? randomBetween(60, 120) : randomBetween(6, 20),
        type,
        vin: `VIN${String(Math.floor(randomBetween(1, 100))).padStart(6, '0')}`,
      });
    }
  }
  return records.sort((a, b) => b.startTime.localeCompare(a.startTime));
}

export function generateAbnormalReports(days: number) {
  const reports = [];
  const dates = generateDateRange(days);
  const types = ['能耗突变', '能耗超限', '异常充电'];
  for (const date of dates) {
    const count = Math.floor(randomBetween(0, 4));
    for (let i = 0; i < count; i++) {
      reports.push({
        id: `${date}-${i}`,
        time: `${date} ${String(Math.floor(randomBetween(8, 20))).padStart(2, '0')}:00`,
        vin: `VIN${String(Math.floor(randomBetween(1, 100))).padStart(6, '0')}`,
        type: types[Math.floor(Math.random() * types.length)],
        description: `检测到${types[Math.floor(Math.random() * types.length)]}，偏差${randomBetween(15, 40)}%`,
        channel: ['飞书', '短信', 'App'][Math.floor(Math.random() * 3)],
        receiver: `工程师${Math.floor(randomBetween(1, 10))}`,
        readStatus: Math.random() > 0.5 ? '已读' : '未读',
        status: Math.random() > 0.5 ? '已处理' : '待处理',
      });
    }
  }
  return reports.sort((a, b) => b.time.localeCompare(a.time));
}

export function generateAlertRecords(days: number) {
  const records = [];
  const dates = generateDateRange(days);
  for (const date of dates) {
    const count = Math.floor(randomBetween(2, 8));
    for (let i = 0; i < count; i++) {
      const type = alertTypes[Math.floor(Math.random() * alertTypes.length)];
      records.push({
        id: `${date}-${i}`,
        triggerTime: `${date} ${String(Math.floor(randomBetween(0, 23))).padStart(2, '0')}:${String(Math.floor(randomBetween(0, 59))).padStart(2, '0')}`,
        type,
        summary: `${type}触发，请检查`,
        channel: ['飞书', '短信', 'App'][Math.floor(Math.random() * 3)],
        receiver: `工程师${Math.floor(randomBetween(1, 10))}`,
        readStatus: Math.random() > 0.6 ? '已读' : '未读',
        status: Math.random() > 0.4 ? '已处理' : '待处理',
      });
    }
  }
  return records.sort((a, b) => b.triggerTime.localeCompare(a.triggerTime));
}

// ─── 单车能耗档案数据 ──────────────────────────────

export function generateLifecycleData() {
  const totalMileage = randomBetween(50000, 200000);
  const totalDischarge = randomBetween(8000, 30000);
  const totalRecovery = randomBetween(2000, 8000);
  const totalConsumption = totalDischarge - totalRecovery + randomBetween(500, 2000);
  return {
    totalMileage: Math.round(totalMileage),
    totalDischarge: Math.round(totalDischarge * 100) / 100,
    totalRecovery: Math.round(totalRecovery * 100) / 100,
    totalConsumption: Math.round(totalConsumption * 100) / 100,
    totalEnergyPerKm: Math.round((totalConsumption / totalMileage) * 1000) / 1000,
    driveEnergyPerKm: Math.round(((totalConsumption * 0.75) / totalMileage) * 1000) / 1000,
    recoveryRate: Math.round((totalRecovery / totalDischarge) * 10000) / 100,
    totalGeneration: Math.round(randomBetween(500, 3000) * 100) / 100,
    totalFuelConsumption: Math.round(randomBetween(100, 2000) * 100) / 100,
    fuelElectricRatio: Math.round(randomBetween(0.1, 2.0) * 100) / 100,
    motor1Discharge: Math.round(randomBetween(3000, 15000) * 100) / 100,
    motor1Recovery: Math.round(randomBetween(1000, 5000) * 100) / 100,
    motor2Discharge: Math.round(randomBetween(2000, 10000) * 100) / 100,
    motor2Recovery: Math.round(randomBetween(800, 4000) * 100) / 100,
    oilPumpConsumption: Math.round(randomBetween(100, 800) * 100) / 100,
    airPumpConsumption: Math.round(randomBetween(80, 600) * 100) / 100,
    dcdcConsumption: Math.round(randomBetween(200, 1500) * 100) / 100,
    cabAirConditioning: Math.round(randomBetween(500, 3000) * 100) / 100,
    cabPtc: Math.round(randomBetween(200, 1500) * 100) / 100,
    batteryCooling: Math.round(randomBetween(150, 1200) * 100) / 100,
    batteryPtc: Math.round(randomBetween(100, 800) * 100) / 100,
    superstructure: Math.round(randomBetween(300, 2000) * 100) / 100,
    componentDistribution: [
      { name: '驱动电机1', value: Math.round((randomBetween(3000, 15000) / totalMileage) * 1000) / 1000 },
      { name: '驱动电机2', value: Math.round((randomBetween(2000, 10000) / totalMileage) * 1000) / 1000 },
      { name: '油泵', value: Math.round((randomBetween(100, 800) / totalMileage) * 1000) / 1000 },
      { name: '气泵', value: Math.round((randomBetween(80, 600) / totalMileage) * 1000) / 1000 },
      { name: 'DCDC', value: Math.round((randomBetween(200, 1500) / totalMileage) * 1000) / 1000 },
      { name: '驾驶室空调', value: Math.round((randomBetween(500, 3000) / totalMileage) * 1000) / 1000 },
      { name: '驾驶室PTC', value: Math.round((randomBetween(200, 1500) / totalMileage) * 1000) / 1000 },
      { name: '电池水冷', value: Math.round((randomBetween(150, 1200) / totalMileage) * 1000) / 1000 },
      { name: '电池PTC', value: Math.round((randomBetween(100, 800) / totalMileage) * 1000) / 1000 },
      { name: '上装', value: Math.round((randomBetween(300, 2000) / totalMileage) * 1000) / 1000 },
    ],
  };
}

export function generatePeriodData() {
  const mileage = randomBetween(500, 5000);
  const totalConsumption = randomBetween(100, 1500);
  return {
    mileage: Math.round(mileage),
    totalConsumption: Math.round(totalConsumption * 100) / 100,
    totalDriveConsumption: Math.round((totalConsumption * 0.75) * 100) / 100,
    totalRecovery: Math.round(randomBetween(20, 300) * 100) / 100,
    energyPerKm: Math.round((totalConsumption / mileage) * 1000) / 1000,
    driveEnergyPerKm: Math.round(((totalConsumption * 0.75) / mileage) * 1000) / 1000,
    recoveryRatio: Math.round(randomBetween(10, 35) * 100) / 100,
    motorEnergyPerKm: Math.round((randomBetween(50, 600) / mileage) * 1000) / 1000,
    oilPumpEnergyPerKm: Math.round((randomBetween(5, 50) / mileage) * 1000) / 1000,
    airPumpEnergyPerKm: Math.round((randomBetween(3, 40) / mileage) * 1000) / 1000,
    dcdcEnergyPerKm: Math.round((randomBetween(10, 100) / mileage) * 1000) / 1000,
    cabAcEnergyPerKm: Math.round((randomBetween(15, 150) / mileage) * 1000) / 1000,
    cabPtcEnergyPerKm: Math.round((randomBetween(5, 80) / mileage) * 1000) / 1000,
    batteryCoolingEnergyPerKm: Math.round((randomBetween(5, 60) / mileage) * 1000) / 1000,
    batteryPtcEnergyPerKm: Math.round((randomBetween(3, 40) / mileage) * 1000) / 1000,
    superstructureEnergyPerKm: Math.round((randomBetween(10, 100) / mileage) * 1000) / 1000,
    energyError: Math.round(randomBetween(-0.05, 0.05) * 1000) / 1000,
    batteryRated: Math.round(randomBetween(80, 300)),
    batteryTotalConsumption: Math.round((totalConsumption * 0.95) * 100) / 100,
    startSoc: Math.floor(randomBetween(80, 100)),
    endSoc: Math.floor(randomBetween(10, 50)),
    consumedSoc: Math.floor(randomBetween(30, 70)),
    socCalculatedConsumption: Math.round(randomBetween(50, 500) * 100) / 100,
    socCalculatedDiff: Math.round(randomBetween(-10, 10) * 100) / 100,
    soh: Math.round(randomBetween(85, 99)),
    batteryDischarge: Math.round(randomBetween(80, 1200) * 100) / 100,
    batteryCharge: Math.round(randomBetween(20, 300) * 100) / 100,
    motorTotalConsumption: Math.round(randomBetween(50, 800) * 100) / 100,
    motorDrive: Math.round(randomBetween(40, 700) * 100) / 100,
    motorRecovery: Math.round(randomBetween(10, 200) * 100) / 100,
    avgSpeed: Math.round(randomBetween(15, 45)),
    nonZeroAvgSpeed: Math.round(randomBetween(25, 55)),
    stopStartCount: Math.floor(randomBetween(50, 500)),
    stopsPerKm: Math.round((randomBetween(50, 500) / mileage) * 100) / 100,
    driveRatio: Math.round(randomBetween(30, 50) * 100) / 100,
    coastRatio: Math.round(randomBetween(15, 30) * 100) / 100,
    brakeOnlyRatio: Math.round(randomBetween(5, 15) * 100) / 100,
    auxBrakeOnlyRatio: Math.round(randomBetween(3, 12) * 100) / 100,
    brakePlusAuxRatio: Math.round(randomBetween(5, 20) * 100) / 100,
    pureElectricBrakeRatio: Math.round(randomBetween(10, 30) * 100) / 100,
    airBrakeRatio: Math.round(randomBetween(2, 10) * 100) / 100,
    avgBrakeOpening: Math.round(randomBetween(10, 40)),
    avgPureElectricBrakeOpening: Math.round(randomBetween(8, 35)),
    avgAirBrakeTriggerOpening: Math.round(randomBetween(20, 50)),
    avgAirBrakeOpening: Math.round(randomBetween(15, 40)),
    auxBrakeDistribution: [
      { name: '档位1', value: Math.floor(randomBetween(10, 30)) },
      { name: '档位2', value: Math.floor(randomBetween(15, 35)) },
      { name: '档位3', value: Math.floor(randomBetween(10, 25)) },
      { name: '档位4', value: Math.floor(randomBetween(5, 20)) },
      { name: '档位5', value: Math.floor(randomBetween(3, 15)) },
    ],
    speedDistribution: [
      { name: '0-10', value: Math.floor(randomBetween(5, 20)) },
      { name: '10-20', value: Math.floor(randomBetween(15, 35)) },
      { name: '20-30', value: Math.floor(randomBetween(20, 40)) },
      { name: '30-40', value: Math.floor(randomBetween(15, 30)) },
      { name: '40-50', value: Math.floor(randomBetween(10, 25)) },
      { name: '50-60', value: Math.floor(randomBetween(5, 20)) },
      { name: '60-70', value: Math.floor(randomBetween(3, 15)) },
      { name: '70-80', value: Math.floor(randomBetween(2, 10)) },
      { name: '>80', value: Math.floor(randomBetween(1, 8)) },
    ],
    speedCurve: generateTrendData(48, 35).map(d => ({ time: d.date.slice(5) + ' ' + String(Math.floor(randomBetween(0, 23))).padStart(2, '0') + ':00', speed: Math.round(d.value) })),
    torqueCurve: generateTrendData(48, 150).map(d => ({ time: d.date.slice(5) + ' ' + String(Math.floor(randomBetween(0, 23))).padStart(2, '0') + ':00', torque: Math.round(d.value) })),
    powerCurve: generateTrendData(48, 80).map(d => ({ time: d.date.slice(5) + ' ' + String(Math.floor(randomBetween(0, 23))).padStart(2, '0') + ':00', power: Math.round(d.value) })),
    batteryPowerCurve: generateTrendData(48, 60).map(d => ({ time: d.date.slice(5) + ' ' + String(Math.floor(randomBetween(0, 23))).padStart(2, '0') + ':00', power: Math.round(d.value) })),
    socCurve: generateTrendData(48, 55).map(d => ({ time: d.date.slice(5) + ' ' + String(Math.floor(randomBetween(0, 23))).padStart(2, '0') + ':00', soc: Math.min(100, Math.max(10, Math.round(d.value))) })),
    tempCurve: generateTrendData(48, 35).map(d => ({ time: d.date.slice(5) + ' ' + String(Math.floor(randomBetween(0, 23))).padStart(2, '0') + ':00', temp: Math.round(d.value) })),
    brakeOpeningDistribution: [
      { name: '0-20%', value: Math.floor(randomBetween(30, 50)) },
      { name: '20-40%', value: Math.floor(randomBetween(20, 35)) },
      { name: '40-60%', value: Math.floor(randomBetween(10, 25)) },
      { name: '60-80%', value: Math.floor(randomBetween(5, 15)) },
      { name: '80-100%', value: Math.floor(randomBetween(3, 10)) },
    ],
    throttleDistribution: [
      { name: '0-20%', value: Math.floor(randomBetween(35, 55)) },
      { name: '20-40%', value: Math.floor(randomBetween(20, 35)) },
      { name: '40-60%', value: Math.floor(randomBetween(10, 25)) },
      { name: '60-80%', value: Math.floor(randomBetween(5, 15)) },
      { name: '80-100%', value: Math.floor(randomBetween(3, 10)) },
    ],
    motorTempDistribution: [
      { name: '<40℃', value: Math.floor(randomBetween(10, 25)) },
      { name: '40-60℃', value: Math.floor(randomBetween(25, 45)) },
      { name: '60-80℃', value: Math.floor(randomBetween(20, 35)) },
      { name: '80-100℃', value: Math.floor(randomBetween(8, 20)) },
      { name: '>100℃', value: Math.floor(randomBetween(3, 12)) },
    ],
    gearTimeDistribution: [
      { name: '空档', value: Math.floor(randomBetween(5, 15)) },
      { name: '1档', value: Math.floor(randomBetween(10, 25)) },
      { name: '2档', value: Math.floor(randomBetween(15, 30)) },
      { name: '3档', value: Math.floor(randomBetween(20, 35)) },
      { name: '4档', value: Math.floor(randomBetween(15, 30)) },
      { name: '5档', value: Math.floor(randomBetween(8, 20)) },
    ],
    motorWorkPoints: Array.from({ length: 50 }, () => ({
      rpm: Math.round(randomBetween(0, 6000)),
      torque: Math.round(randomBetween(-200, 400)),
      efficiency: Math.round(randomBetween(80, 97)),
    })),
    componentEnergyDistribution: [
      { name: '驱动电机1', value: Math.round(randomBetween(30, 300) * 100) / 100 },
      { name: '驱动电机2', value: Math.round(randomBetween(20, 200) * 100) / 100 },
      { name: '油泵', value: Math.round(randomBetween(2, 20) * 100) / 100 },
      { name: '气泵', value: Math.round(randomBetween(1, 15) * 100) / 100 },
      { name: 'DCDC', value: Math.round(randomBetween(5, 50) * 100) / 100 },
      { name: '驾驶室空调', value: Math.round(randomBetween(8, 80) * 100) / 100 },
      { name: '驾驶室PTC', value: Math.round(randomBetween(3, 40) * 100) / 100 },
      { name: '电池水冷', value: Math.round(randomBetween(3, 30) * 100) / 100 },
      { name: '电池PTC', value: Math.round(randomBetween(2, 20) * 100) / 100 },
      { name: '上装', value: Math.round(randomBetween(5, 50) * 100) / 100 },
    ],
  };
}

export const mockVehicles = generateMockVehicles(50);
export const mockTrips = generateTripData(mockVehicles[0].vin, 30);
export const mockChargingRecords = generateChargingRecords(30);
export const mockAbnormalReports = generateAbnormalReports(30);
export const mockAlertRecords = generateAlertRecords(30);
