import { Outlet } from 'react-router-dom';
import TopNav from './TopNav';
import Sidebar from './Sidebar';
import Breadcrumb from './Breadcrumb';
import { useGlobal } from '@/context/GlobalContext';
import { cn } from '@/lib/utils';

export default function Layout() {
  const { sidebarCollapsed } = useGlobal();
  return (
    <div className="min-h-screen bg-gray-50">
      <TopNav />
      <Sidebar />
      <main className={cn(
        'pt-14 transition-all duration-300',
        sidebarCollapsed ? 'pl-16' : 'pl-56'
      )}>
        <div className="p-6">
          <Breadcrumb />
          <Outlet />
        </div>
      </main>
    </div>
  );
}
