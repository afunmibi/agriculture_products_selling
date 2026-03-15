import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardApi, ordersApi } from '@/api/orders';
import { Eye, Package, Clock, CheckCircle, Truck, XCircle, RefreshCw, Loader2 } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';
import type { Order } from '@/types';

const statusOptions = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];

const statusConfig: Record<string, { icon: typeof Package; color: string }> = {
  pending: { icon: Clock, color: 'text-yellow-500' },
  confirmed: { icon: CheckCircle, color: 'text-blue-500' },
  processing: { icon: Package, color: 'text-purple-500' },
  shipped: { icon: Truck, color: 'text-indigo-500' },
  delivered: { icon: CheckCircle, color: 'text-green-500' },
  cancelled: { icon: XCircle, color: 'text-red-500' },
  refunded: { icon: RefreshCw, color: 'text-gray-500' },
};

export default function DashboardOrders() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const { data: ordersData, isLoading } = useQuery({
    queryKey: ['dashboard-orders', statusFilter],
    queryFn: () => dashboardApi.getOrders({ status: statusFilter || undefined }),
  });

  const orders = ordersData?.data || [];

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => ordersApi.updateOrderStatus(id, status as 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['dashboard-orders'] }),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Orders</h1>

      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto">
          <option value="">All Status</option>
          {statusOptions.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Order ID</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Buyer</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Items</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Total</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Payment</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Status</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? (
              <tr><td colSpan={7} className="px-6 py-8 text-center"><Loader2 className="animate-spin mx-auto" /></td></tr>
            ) : orders.map((order) => {
              const config = statusConfig[order.status] || statusConfig.pending;
              const StatusIcon = config.icon;
              return (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium">#{order.id}</td>
                  <td className="px-6 py-4">
                    <p className="text-gray-800">{order.buyer?.name}</p>
                    <p className="text-sm text-gray-500">{order.buyer?.email}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{order.items?.length || 0} items</td>
                  <td className="px-6 py-4 font-medium text-primary">{formatCurrency(order.total_amount)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      order.payment_status === 'paid' ? 'bg-green-100 text-green-700' :
                      order.payment_status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {order.payment_status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`flex items-center gap-1 ${config.color}`}>
                      <StatusIcon size={16} />
                      <span className="capitalize">{order.status}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => setSelectedOrder(order)} className="p-2 text-gray-400 hover:text-primary">
                        <Eye size={18} />
                      </button>
                      <select
                        value={order.status}
                        onChange={(e) => updateStatus.mutate({ id: order.id, status: e.target.value })}
                        className="text-sm border border-gray-300 rounded px-2 py-1"
                      >
                        {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedOrder(null)}>
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Order #{selectedOrder.id}</h2>
              <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Buyer</p>
                  <p className="font-medium">{selectedOrder.buyer?.name}</p>
                  <p className="text-sm">{selectedOrder.buyer?.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Date</p>
                  <p className="font-medium">{new Date(selectedOrder.created_at).toLocaleString()}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500">Delivery Address</p>
                <p>{selectedOrder.delivery_address}, {selectedOrder.delivery_city}, {selectedOrder.delivery_state}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-2">Items</p>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item, i) => (
                    <div key={i} className="flex justify-between p-2 bg-gray-50 rounded">
                      <span>{item.product?.name} x {item.quantity}</span>
                      <span className="font-medium">{formatCurrency(item.subtotal)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-4 pt-4 border-t">
                  <span className="font-bold">Total</span>
                  <span className="font-bold text-primary">{formatCurrency(selectedOrder.total_amount)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}