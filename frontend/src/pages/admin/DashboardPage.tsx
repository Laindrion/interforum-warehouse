import { useQuery } from '@tanstack/react-query';
import {
   BarChart,
   Bar,
   XAxis,
   YAxis,
   Tooltip,
   ResponsiveContainer,
   PieChart,
   Pie,
   Cell,
   CartesianGrid,
} from 'recharts';
import { Layers, Boxes, PackageCheck, Crown } from 'lucide-react';
import { statsApi } from '@/lib/services';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatNumber } from '@/lib/utils';

const PIE_COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2', '#db2777', '#65a30d'];

function StatTile({
   icon,
   label,
   value,
   accent,
}: {
   icon: React.ReactNode;
   label: string;
   value: string;
   accent: string;
}) {
   return (
      <Card>
         <CardContent className="flex items-center gap-4 p-5">
            <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${accent}`}>{icon}</div>
            <div className="min-w-0">
               <p className="truncate text-3xl font-bold leading-tight">{value}</p>
               <p className="text-sm text-muted-foreground">{label}</p>
            </div>
         </CardContent>
      </Card>
   );
}

export function DashboardPage() {
   const { data: stats, isLoading } = useQuery({
      queryKey: ['stats', 'dashboard'],
      queryFn: statsApi.dashboard,
   });

   const breakdown = stats?.categoryBreakdown ?? [];

   return (
      <div className="space-y-6">
         <div>
            <h1 className="text-2xl font-bold tracking-tight">Панель управления</h1>
            <p className="text-muted-foreground">Обзор склада в реальном времени.</p>
         </div>

         {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
               {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-24 rounded-xl" />
               ))}
            </div>
         ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
               <StatTile
                  icon={<Layers className="h-6 w-6 text-primary" />}
                  label="Категории"
                  value={formatNumber(stats!.totalCategories)}
                  accent="bg-primary/10"
               />
               <StatTile
                  icon={<Boxes className="h-6 w-6 text-success" />}
                  label="Позиций мебели"
                  value={formatNumber(stats!.totalFurniture)}
                  accent="bg-success/10"
               />
               <StatTile
                  icon={<PackageCheck className="h-6 w-6 text-primary" />}
                  label="Всего единиц"
                  value={formatNumber(stats!.totalUnits)}
                  accent="bg-primary/10"
               />
               <StatTile
                  icon={<Crown className="h-6 w-6 text-warning" />}
                  label="Мебель руководства"
                  value={formatNumber(stats!.managementCount)}
                  accent="bg-warning/10"
               />
            </div>
         )}

         {/* Графики */}
         <div className="grid gap-4 ">   {/*  lg:grid-cols-5 */}
            <Card className="lg:col-span-3">
               <CardHeader>
                  <CardTitle>Позиции по категориям</CardTitle>
               </CardHeader>
               <CardContent>
                  <div className="h-72 w-full">
                     {breakdown.length > 0 && (
                        <ResponsiveContainer width="100%" height="100%">
                           <BarChart data={breakdown} margin={{ top: 8, right: 8, left: -16, bottom: 8 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                              <XAxis
                                 dataKey="name"
                                 tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                                 interval={0}
                                 angle={-25}
                                 textAnchor="end"
                                 height={60}
                              />
                              <YAxis
                                 allowDecimals={false}
                                 tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                              />
                              <Tooltip
                                 contentStyle={{
                                    background: 'hsl(var(--card))',
                                    border: '1px solid hsl(var(--border))',
                                    borderRadius: 8,
                                    fontSize: 13,
                                 }}
                              />
                              <Bar dataKey="furnitureCount" name="Позиции" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                           </BarChart>
                        </ResponsiveContainer>
                     )}
                  </div>
               </CardContent>
            </Card>
         </div>
      </div>
   );
}
