import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const pathMap: Record<string, string> = {
  '/dashboard': '整体能耗看板',
  '/model-comparison': '车系能耗对比',
  '/trend-analysis': '能耗趋势分析',
  '/vehicle-energy': '整车能耗分析',
  '/vehicle-profile': '单车能耗档案',
  '/trip-analysis': '趟次行程能耗分析',
  '/braking-recovery': '制动能量回收分析',
  '/charging-analysis': '充电分析',
  '/discharge-analysis': '放电分析',
  '/driving-condition': '行驶工况分析',
  '/high-energy-vehicles': '高能耗车辆识别',
  '/abnormal-reports': '异常车辆报告推送',
  '/abnormal-charging': '异常充电识别',
  '/maintenance-suggestions': '维修检查建议',
  '/alert-records': '智能提醒记录',
  '/alert-management': '智能提醒管理',
  '/report-service': '报告服务',
  '/value-added-products': '增值服务产品管理',
  '/cp-sp-management': 'CP/SP生态管理',
  '/value-added-customers': '增值服务客户管理',
  '/billing-management': '计费管理',
};

export default function Breadcrumb() {
  const location = useLocation();
  const currentName = pathMap[location.pathname] || '未知页面';

  return (
    <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4">
      <Link to="/dashboard" className="flex items-center hover:text-blue-600 transition-colors">
        <Home className="w-4 h-4" />
      </Link>
      <ChevronRight className="w-3 h-3" />
      <span className="text-gray-900 font-medium">{currentName}</span>
    </nav>
  );
}
