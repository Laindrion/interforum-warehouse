import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { HomePage } from '@/pages/HomePage';
import { CategoryPage } from '@/pages/CategoryPage';
import { FurnitureDetailPage } from '@/pages/FurnitureDetailPage';
import { SearchPage } from '@/pages/SearchPage';
import { TemporaryPage } from '@/pages/TemporaryPage';
import { LoginPage } from '@/pages/admin/LoginPage';
import { DashboardPage } from '@/pages/admin/DashboardPage';
import { AdminCategoriesPage } from '@/pages/admin/AdminCategoriesPage';
import { AdminFurniturePage } from '@/pages/admin/AdminFurniturePage';
import { AuditPage } from '@/pages/admin/AuditPage';
import { Button } from '@/components/ui/button';

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
      <p className="text-6xl font-bold text-primary">404</p>
      <p className="text-muted-foreground">Страница не найдена.</p>
      <Link to="/">
        <Button>На главную</Button>
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public store */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/categories/:id" element={<CategoryPage />} />
          <Route path="/furniture/:id" element={<FurnitureDetailPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/temporary" element={<TemporaryPage />} />
        </Route>

        {/* Admin auth */}
        <Route path="/login" element={<LoginPage />} />

        {/* Admin (protected) */}
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<DashboardPage />} />
          <Route path="/admin/furniture" element={<AdminFurniturePage />} />
          <Route path="/admin/categories" element={<AdminCategoriesPage />} />
          <Route path="/admin/audit" element={<AuditPage />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
