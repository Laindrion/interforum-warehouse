import { Link, useNavigate } from 'react-router-dom';
import { Warehouse, LayoutDashboard, LogIn, Search, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { useAuth } from '@/features/auth/AuthContext';

export function Navbar() {
   const { isAuthenticated } = useAuth();
   const navigate = useNavigate();
   const { isAdmin, logout } = useAuth();


   return (
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
         <div className="container flex h-16 items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-2">
               <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Warehouse className="h-5 w-5" />
               </span>
               <span className="text-lg font-bold tracking-tight">Interforum Warehouse</span>
            </Link>

            <nav className="flex items-center gap-1 sm:gap-2">
               <Button variant="ghost" size="sm" onClick={() => navigate('/search')} className="gap-2">
                  <Search className="h-4 w-4" />
                  <span className="hidden sm:inline">Поиск</span>
               </Button>
               <ThemeToggle />
               {isAdmin && (
                  <Button variant="default" size="sm" onClick={() => navigate('/admin')} className="gap-2">
                     <LayoutDashboard className="h-4 w-4" />
                     <span className="hidden sm:inline">Панель</span>
                  </Button>
               )}
               <Button variant="outline" size="sm" onClick={() => { logout(); navigate('/login'); }} className="gap-2">
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Выйти</span>
               </Button>
            </nav>
         </div>
      </header>
   );
}
