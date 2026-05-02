export interface IndustryNews {
  id: string;
  title: string;
  summary: string;
  category: '政策' | '市场' | '技术' | '竞品' | '能源价格';
  impact: '利好' | '利空' | '中性';
  urgency: '紧急' | '重要' | '普通';
  publishTime: string;
  source: string;
  relatedSeries?: string[];
  relatedPowerType?: string[];
  tags: string[];
  isRead: boolean;
}

export interface PolicyEvent {
  id: string;
  title: string;
  eventDate: string;
  category: '国家级' | '地方级' | '行业标准';
  status: '已生效' | '即将生效' | '征求意见稿' | '预告';
  impact: '利好' | '利空' | '中性';
  description: string;
  affectedAreas: string[];
}

const now = new Date();
const fmt = (d: Date) => d.toISOString().slice(0, 16).replace('T', ' ');

export const industryNewsData: IndustryNews[] = [
  {
    id: '1',
    title: '工信部发布《新能源商用车能耗测试方法》修订征求意见稿',
    summary: '新版标准将能耗测试工况从C-WTVC调整为更具中国特色的CHTC-LT工况，预计增程车型能耗评价将提升15%权重。',
    category: '政策',
    impact: '利好',
    urgency: '紧急',
    publishTime: fmt(new Date(now.getTime() - 1000 * 60 * 15)),
    source: '工信部官网',
    relatedPowerType: ['纯电车', '增程车'],
    tags: ['能耗标准', '测试工况', 'CHTC'],
    isRead: false,
  },
  {
    id: '2',
    title: '国常会：延续新能源汽车购置税减免政策至2027年底',
    summary: '会议明确新能源汽车购置税减免政策再延长4年，预计带动新能源商用车销量增长20%以上。',
    category: '政策',
    impact: '利好',
    urgency: '紧急',
    publishTime: fmt(new Date(now.getTime() - 1000 * 60 * 45)),
    source: '新华社',
    relatedPowerType: ['纯电车', '增程车', '氢燃料电池'],
    tags: ['购置税', '补贴政策', '国常会'],
    isRead: false,
  },
  {
    id: '3',
    title: '国家发展改革委：工商业电价峰谷差扩大至4:1',
    summary: '峰谷电价差扩大将显著提升纯电重卡夜间充电的经济性，预计吨公里成本下降8-12%。',
    category: '能源价格',
    impact: '利好',
    urgency: '重要',
    publishTime: fmt(new Date(now.getTime() - 1000 * 60 * 60 * 2)),
    source: '发改委',
    relatedPowerType: ['纯电车'],
    tags: ['电价', '峰谷差', '运营成本'],
    isRead: false,
  },
  {
    id: '4',
    title: '欧盟通过《新电池法规》，碳足迹声明成强制性要求',
    summary: '2027年起进入欧盟市场的新能源车辆需提供全生命周期碳足迹报告，对电池回收和能耗透明度提出更高要求。',
    category: '政策',
    impact: '中性',
    urgency: '重要',
    publishTime: fmt(new Date(now.getTime() - 1000 * 60 * 60 * 4)),
    source: '欧盟委员会',
    relatedSeries: ['E系列', 'G系列'],
    tags: ['碳足迹', '电池法规', '出口'],
    isRead: false,
  },
  {
    id: '5',
    title: '比亚迪发布新一代纯电重卡，百公里电耗降至95kWh',
    summary: '搭载刀片电池2.0技术，能量密度提升至190Wh/kg，整车风阻系数降至0.42，对现有产品形成直接竞争压力。',
    category: '竞品',
    impact: '利空',
    urgency: '重要',
    publishTime: fmt(new Date(now.getTime() - 1000 * 60 * 60 * 5)),
    source: '汽车之家',
    relatedSeries: ['A系列', 'D系列'],
    relatedPowerType: ['纯电车'],
    tags: ['竞品动态', '比亚迪', '刀片电池'],
    isRead: false,
  },
  {
    id: '6',
    title: '国际油价突破90美元/桶，柴油车运营成本压力陡增',
    summary: 'WTI原油连续3日上涨，国内0号柴油零售价上调0.18元/升，柴油重卡百公里燃油成本增加约12元。',
    category: '能源价格',
    impact: '利好',
    urgency: '紧急',
    publishTime: fmt(new Date(now.getTime() - 1000 * 60 * 60 * 6)),
    source: '财联社',
    relatedPowerType: ['纯电车', '增程车', '氢燃料电池'],
    tags: ['油价', '柴油', '运营成本'],
    isRead: false,
  },
  {
    id: '7',
    title: '交通运输部：2025年底前建成覆盖全国的高速公路充换电网络',
    summary: '高速公路服务区充电车位占比不低于10%，换电站间距不超过200公里，纯电重卡长途运输瓶颈将大幅缓解。',
    category: '政策',
    impact: '利好',
    urgency: '重要',
    publishTime: fmt(new Date(now.getTime() - 1000 * 60 * 60 * 8)),
    source: '交通运输部',
    relatedPowerType: ['纯电车'],
    tags: ['充换电', '基础设施', '高速公路'],
    isRead: false,
  },
  {
    id: '8',
    title: '固态电池量产时间表提前，宁德时代宣布2026年小批量装车',
    summary: '能量密度预计达400Wh/kg，充电时间缩短至10分钟，将对现有磷酸铁锂和三元锂路线产生颠覆性影响。',
    category: '技术',
    impact: '中性',
    urgency: '普通',
    publishTime: fmt(new Date(now.getTime() - 1000 * 60 * 60 * 12)),
    source: '证券时报',
    relatedPowerType: ['纯电车'],
    tags: ['固态电池', '宁德时代', '技术路线'],
    isRead: false,
  },
  {
    id: '9',
    title: '京津冀地区实施国六b排放标准过渡期提前6个月',
    summary: '原定于2025年7月实施的国六b排放标准提前至2025年1月执行，柴油车更新需求将集中释放。',
    category: '政策',
    impact: '利空',
    urgency: '重要',
    publishTime: fmt(new Date(now.getTime() - 1000 * 60 * 60 * 24)),
    source: '生态环境部',
    relatedPowerType: ['柴油', '纯电车', '增程车'],
    tags: ['排放', '国六b', '标准升级'],
    isRead: false,
  },
  {
    id: '10',
    title: '中汽协数据：10月新能源商用车渗透率突破18%，同比+6.2pct',
    summary: '纯电重卡销量同比增长87%，增程轻卡销量环比增长34%，市场正加速向新能源切换。',
    category: '市场',
    impact: '利好',
    urgency: '普通',
    publishTime: fmt(new Date(now.getTime() - 1000 * 60 * 60 * 26)),
    source: '中汽协',
    relatedPowerType: ['纯电车', '增程车'],
    tags: ['渗透率', '销量', '市场趋势'],
    isRead: false,
  },
];

export const policyEventsData: PolicyEvent[] = [
  {
    id: '1',
    title: '《新能源汽车产业发展规划（2025-2035）》实施细则发布',
    eventDate: '2025-03-01',
    category: '国家级',
    status: '即将生效',
    impact: '利好',
    description: '明确新能源商用车在城市配送、港口运输、厂区物流等场景的推广目标，要求2027年新能源商用车渗透率达30%。',
    affectedAreas: ['城市配送', '港口运输', '厂区物流'],
  },
  {
    id: '2',
    title: '碳排放权交易扩容至交通运输行业',
    eventDate: '2025-06-01',
    category: '国家级',
    status: '预告',
    impact: '利空',
    description: '年碳排放量超过2.6万吨的物流车队将被纳入碳交易市场，柴油车运营成本预计增加3-5%。',
    affectedAreas: ['重卡物流', '长途运输'],
  },
  {
    id: '3',
    title: '北京市新能源货车路权优先政策延续',
    eventDate: '2025-01-01',
    category: '地方级',
    status: '已生效',
    impact: '利好',
    description: '五环内新能源货车不限行，纯电/增程轻卡可24小时通行，柴油货车仅允许0-6时通行。',
    affectedAreas: ['城市配送', '末端物流'],
  },
  {
    id: '4',
    title: 'GB/T 18386.3《电动汽车能量消耗量》新国标实施',
    eventDate: '2025-07-01',
    category: '行业标准',
    status: '即将生效',
    impact: '中性',
    description: '新增高低温环境能耗测试要求（-7℃和35℃），能耗标定数据需增加温度修正系数。',
    affectedAreas: ['能耗测试', '标定认证'],
  },
  {
    id: '5',
    title: '氢燃料电池汽车示范城市群补贴政策到期评估',
    eventDate: '2025-12-31',
    category: '国家级',
    status: '预告',
    impact: '中性',
    description: '首批燃料电池汽车示范城市群补贴将于年底到期，是否延续将根据评估结果决定。',
    affectedAreas: ['氢燃料电池', '重卡'],
  },
  {
    id: '6',
    title: '长三角区域统一新能源商用车充换电标准',
    eventDate: '2025-04-15',
    category: '地方级',
    status: '征求意见稿',
    impact: '利好',
    description: '统一换电电池包尺寸、接口协议和通信标准，实现区域内换电站互联互通。',
    affectedAreas: ['换电重卡', '区域物流'],
  },
];

export function getUnreadCount(): number {
  return industryNewsData.filter(n => !n.isRead).length;
}

export function getUrgentCount(): number {
  return industryNewsData.filter(n => n.urgency === '紧急' && !n.isRead).length;
}
