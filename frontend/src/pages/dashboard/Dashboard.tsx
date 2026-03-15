import { useQuery } from '@tanstack/react-query';
import { dashboardApi, DashboardStats } from '@/api/orders';
import { Package, ShoppingCart, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '@/utils/currency';

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: dashboardApi.getStats,
  });

  const mockChartData = [
    { name: 'Jan', revenue: 4000 },
    { name: 'Feb', revenue: 3000 },
    { name: 'Mar', revenue: 2000 },
    { name: 'Apr', revenue: 2780 },
    { name: 'May', revenue: 1890 },
    { name: 'Jun', revenue: 2390 },
  ];

  if (isLoading) {
    return <div className="p-6">Loading...</div>;
  }

  const statCards = [
    { title: 'Total Products', value: stats?.total_products || 0, icon: Package, color: 'bg-blue-500' },
    { title: 'Active Listings', value: stats?.active_listings || 0, icon: ShoppingCart, color: 'bg-green-500' },
    { title: 'Total Orders', value: stats?.total_orders || 0, icon: DollarSign, color: 'bg-purple-500' },
    { title: 'Pending Orders', value: stats?.pending_orders || 0, icon: TrendingUp, color: 'bg-yellow-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card) => (
          <div key={card.title} className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">{card.title}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{card.value}</p>
              </div>
              <div className={`${card.color} p-3 rounded-lg`}>
                <card.icon className="text-white" size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Revenue This Month</h2>
            <div className="flex items-center gap-2 text-green-500">
              {stats?.revenue_change && stats.revenue_change >= 0 ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
              <span className="font-medium">{stats?.revenue_change || 0}%</span>
            </div>
          </div>
          <p className="text-3xl font-bold text-primary">{formatCurrency(stats?.revenue_this_month || 0)}</p>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <a href="/dashboard/products/new" className="btn-primary text-center">Add Product</a>
            <a href="/dashboard/orders" className="btn-accent text-center">View Orders</a>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Revenue Trend (Last 6 Months)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={mockChartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="revenue" fill="#2D6A4F" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}