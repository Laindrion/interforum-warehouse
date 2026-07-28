import { NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom';
import {
   LayoutDashboard,
   Boxes,
   Layers,
   ScrollText,
   LogOut,
   Warehouse,
   Home,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { useAuth } from '@/features/auth/AuthContext';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
   { to: '/admin', label: 'Панель', icon: LayoutDashboard, end: true },
   { to: '/admin/furniture', label: 'Мебель', icon: Boxes, end: false },
   { to: '/admin/categories', label: 'Категории', icon: Layers, end: false },
   { to: '/admin/audit', label: 'Журнал', icon: ScrollText, end: false },
];

export function AdminLayout() {
   const { isAuthenticated, isAdmin, isLoading, user, logout } = useAuth();
   const navigate = useNavigate();

   if (isLoading) {
      return (
         <div className="flex min-h-screen items-center justify-center text-muted-foreground">
            Загрузка…
         </div>
      );
   }
   if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
   }
   if (!isAdmin) {
      return <Navigate to="/" replace />;
   }
   const handleLogout = () => {
      logout();
      navigate('/');
   };

   return (
      <div className="flex min-h-screen bg-muted/30">
         {/* Sidebar */}
         <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card lg:flex">
            <div className="flex h-16 items-center gap-2 border-b border-border px-6">
               <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Warehouse className="h-4 w-4" />
               </span>
               <span className="font-bold">Interforum Warehouse</span>
            </div>
            <nav className="flex-1 space-y-1 p-4">
               {NAV_ITEMS.map((item) => (
                  <NavLink
                     key={item.to}
                     to={item.to}
                     end={item.end}
                     className={({ isActive }) =>
                        cn(
                           'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                           isActive
                              ? 'bg-primary text-primary-foreground'
                              : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                        )
                     }
                  >
                     <item.icon className="h-4 w-4" />
                     {item.label}
                  </NavLink>
               ))}
            </nav>
            <div className="border-t border-border p-4">
               <NavLink
                  to="/"
                  className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
               >
                  <Home className="h-4 w-4" /> Открыть витрину
               </NavLink>
            </div>
         </aside>

         {/* Main */}
         <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/80 px-4 backdrop-blur-md sm:px-6">
               {/* Mobile nav */}
               <div className="flex items-center gap-1 overflow-x-auto lg:hidden">
                  {NAV_ITEMS.map((item) => (
                     <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) =>
                           cn(
                              'flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium',
                              isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                           )
                        }
                     >
                        <item.icon className="h-3.5 w-3.5" />
                        {item.label}
                     </NavLink>
                  ))}
               </div>
               <div className="hidden lg:block" />
               <div className="flex items-center gap-2">
                  <span className="hidden text-sm text-muted-foreground sm:inline">
                     {user?.username}
                  </span>
                  <ThemeToggle />
                  <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2">
                     <LogOut className="h-4 w-4" />
                     <span className="hidden sm:inline">Выйти</span>
                  </Button>
               </div>
            </header>
            <main className="flex-1 p-4 sm:p-6">
               <Outlet />
            </main>
         </div>
      </div>
   );
}
