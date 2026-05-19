import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { useStore } from '../../store/useStore';

export function Layout() {
  const sidebarCollapsed = useStore((s) => s.sidebarCollapsed);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div
        className="flex-1 flex flex-col overflow-hidden transition-all duration-300"
        style={{ marginLeft: sidebarCollapsed ? '72px' : '240px' }}
      >
        <TopBar />
        <main className="flex-1 overflow-y-auto bg-[#f2f2f7]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
