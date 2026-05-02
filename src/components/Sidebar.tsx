import { useLocation, useNavigate } from 'react-router-dom';
import { useGlobal } from '@/context/GlobalContext';
import { cn } from '@/lib/utils';
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  BarChart3,
  Car,
  Route,
  Settings,
  Bell,
  FileText,
  ShoppingCart,
  Zap,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';

interface MenuItem {
  label: string;
  path?: string;
  icon: React.ReactNode;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  {
    label: '能耗总览',
    icon: <LayoutDashboard className="w-4 h-4" />,
    children: [
      { label: '整体能耗看板', path: '/dashboard', icon: <BarChart3 className="w-4 h-4" /> },
      { label: '车系能耗对比', path: '/model-comparison', icon: <BarChart3 className="w-4 h-4" /> },
      { label: '能耗趋势分析', path: '/trend-analysis', icon: <BarChart3 className="w-4 h-4" /> },
    ],
  },
  {
    label: '车辆能耗分析',
    icon: <Car className="w-4 h-4" />,
    children: [
      { label: '整车能耗分析', path: '/vehicle-energy', icon: <Zap className="w-4 h-4" /> },
      { label: '单车能耗档案', path: '/vehicle-profile', icon: <Car className="w-4 h-4" /> },
      { label: '趟次行程能耗', path: '/trip-analysis', icon: <Route className="w-4 h-4" /> },
      { label: '制动能量回收', path: '/braking-recovery', icon: <Zap className="w-4 h-4" /> },
      { label: '充电分析', path: '/charging-analysis', icon: <Zap className="w-4 h-4" /> },
    ],
  },
  {
    label: '工况分析',
    icon: <Route className="w-4 h-4" />,
    children: [
      { label: '行驶工况分析', path: '/driving-condition', icon: <Route className="w-4 h-4" /> },
    ],
  },
  {
    label: '主动节能服务',
    icon: <Settings className="w-4 h-4" />,
    children: [
      { label: '高能耗车辆识别', path: '/high-energy-vehicles', icon: <BarChart3 className="w-4 h-4" /> },
      { label: '异常车辆报告', path: '/abnormal-reports', icon: <Bell className="w-4 h-4" /> },
      { label: '异常充电识别', path: '/abnormal-charging', icon: <Zap className="w-4 h-4" /> },
      { label: '维修检查建议', path: '/maintenance-suggestions', icon: <Wrench className="w-4 h-4" /> },
    ],
  },
  {
    label: '智能提醒服务',
    icon: <Bell className="w-4 h-4" />,
    children: [
      { label: '智能提醒记录', path: '/alert-records', icon: <Bell className="w-4 h-4" /> },
      { label: '智能提醒管理', path: '/alert-management', icon: <Settings className="w-4 h-4" /> },
    ],
  },
  {
    label: '报告服务',
    icon: <FileText className="w-4 h-4" />,
    children: [
      { label: '报告服务', path: '/report-service', icon: <FileText className="w-4 h-4" /> },
    ],
  },
  {
    label: '智能网联运营',
    icon: <ShoppingCart className="w-4 h-4" />,
    children: [
      { label: '增值服务产品', path: '/value-added-products', icon: <ShoppingCart className="w-4 h-4" /> },
      { label: 'CP/SP生态管理', path: '/cp-sp-management', icon: <ShoppingCart className="w-4 h-4" /> },
      { label: '增值服务客户', path: '/value-added-customers', icon: <ShoppingCart className="w-4 h-4" /> },
      { label: '计费管理', path: '/billing-management', icon: <ShoppingCart className="w-4 h-4" /> },
    ],
  },
];

export default function Sidebar() {
  const { sidebarCollapsed, setSidebarCollapsed } = useGlobal();
  const location = useLocation();
  const navigate = useNavigate();
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({
    '能耗总览': true,
    '车辆能耗分析': true,
    '工况分析': true,
    '主动节能服务': true,
    '智能提醒服务': true,
    '报告服务': true,
    '智能网联运营': true,
  });

  const toggleMenu = (label: string) => {
    setExpandedMenus(prev => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-14 h-[calc(100vh-3.5rem)] bg-white border-r border-gray-200 transition-all duration-300 z-40 flex flex-col',
        sidebarCollapsed ? 'w-16' : 'w-56'
      )}
    >
      <div className="flex-1 overflow-y-auto py-2">
        {menuItems.map((item) => (
          <div key={item.label}>
            <button
              onClick={() => {
                if (sidebarCollapsed) {
                  setSidebarCollapsed(false);
                  setExpandedMenus(prev => ({ ...prev, [item.label]: true }));
                } else {
                  toggleMenu(item.label);
                }
              }}
              className={cn(
                'w-full flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors',
                sidebarCollapsed && 'justify-center'
              )}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              {!sidebarCollapsed && <span className="ml-2 flex-1 text-left">{item.label}</span>}
              {!sidebarCollapsed && item.children && (
                <span className="text-xs text-gray-400">
                  {expandedMenus[item.label] ? '▼' : '▶'}
                </span>
              )}
            </button>
            {!sidebarCollapsed && expandedMenus[item.label] && item.children && (
              <div className="bg-gray-50">
                {item.children.map((child) => (
                  <button
                    key={child.path}
                    onClick={() => child.path && navigate(child.path)}
                    className={cn(
                      'w-full flex items-center pl-9 pr-3 py-2 text-sm transition-colors',
                      location.pathname === child.path
                        ? 'text-blue-600 bg-blue-50 font-medium'
                        : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                    )}
                  >
                    <span className="flex-shrink-0 mr-2">{child.icon}</span>
                    <span>{child.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <button
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        className="p-2 border-t border-gray-200 hover:bg-gray-50 flex items-center justify-center text-gray-500"
      >
        {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </aside>
  );
}
