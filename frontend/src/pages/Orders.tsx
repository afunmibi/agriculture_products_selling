import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ordersApi } from '@/api/orders';
import { Package, Clock, CheckCircle, XCircle, Truck, RefreshCw } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';

const statusConfig: Record<string, { icon: typeof Package; color: string; label: string }> = {
  pending: { icon: Clock, color: 'text-yellow-500', label: 'Pending' },
  confirmed: { icon: CheckCircle, color: 'text-blue-500', label: 'Confirmed' },
  processing: { icon: Package, color: 'text-purple-500', label: 'Processing' },
  shipped: { icon: Truck, color: 'text-indigo-500', label: 'Shipped' },
  delivered: { icon: CheckCircle, color: 'text-green-500', label: 'Delivered' },
  cancelled: { icon: XCircle, color: 'text-red-500', label: 'Cancelled' },
  refunded: { icon: RefreshCw, color: 'text-gray-500', label: 'Refunded' },
};

export default function Orders() {
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: ordersApi.getOrders,
  });

  if (isLoading) {
    return <div className="max-w-7xl mx-auto px-4 py-8">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <Package size={64} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-xl font-semibold text-gray-600 mb-2">No orders yet</h2>
          <p className="text-gray-500 mb-4">Start shopping to see your orders here!</p>
          <Link to="/products" className="btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const config = statusConfig[order.status] || statusConfig.pending;
            const StatusIcon = config.icon;
            return (
              <div key={order.id} className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-semibold">Order #{order.id}</p>
                    <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className={`flex items-center gap-2 ${config.color}`}>
                    <StatusIcon size={20} />
                    <span className="font-medium">{config.label}</span>
                  </div>
                </div>
                <div className="border-t pt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      {order.items?.slice(0, 3).map((item, i) => (
                        <div key={i} className="w-16 h-16 bg-gray-100 rounded-lg">
                          {item.product?.primary_image && (
                            <img src={item.product.primary_image.image_path} alt="" className="w-full h-full object-cover rounded-lg" />
                          )}
                        </div>
                      ))}
                      {order.items && order.items.length > 3 && (
                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500">
                          +{order.items.length - 3}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">{order.items?.length} items</p>
                      <p className="text-xl font-bold text-primary">{formatCurrency(order.total_amount)}</p>
                    </div>
                  </div>
                </div>
                <Link to={`/orders/${order.id}`} className="block mt-4 text-center text-primary hover:underline">
                  View Details
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}