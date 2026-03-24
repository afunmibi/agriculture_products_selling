import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import { ordersApi } from '@/api/orders';
import { useMutation, useQuery } from '@tanstack/react-query';
import { settingsApi } from '@/api/settings';
import { Lock, CreditCard, Truck, MessageCircle, Mail } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';

export default function Checkout() {
  const navigate = useNavigate();
  const { items, getTotal, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const [paymentMethod, setPaymentMethod] = useState<'cash_on_delivery' | 'bank_transfer'>('cash_on_delivery');
  const [formData, setFormData] = useState({
    delivery_address: user?.address || '',
    delivery_city: user?.city || '',
    delivery_state: user?.state || '',
    delivery_notes: '',
  });

  const total = getTotal();
  const { data: publicSettings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: settingsApi.getPublicSettings,
  });
  const parseSettingNumber = (value: string | undefined, fallback: number) => {
    const num = Number(value);
    return Number.isFinite(num) ? num : fallback;
  };
  const freeDeliveryThreshold = parseSettingNumber(publicSettings?.free_delivery_threshold, 50);
  const deliveryFeeThreshold = parseSettingNumber(publicSettings?.delivery_fee, 5.99);
  const deliveryFee = total > freeDeliveryThreshold ? 0 : deliveryFeeThreshold;

  const normalizeWhatsapp = (value?: string) => {
    if (!value) return '';
    const digits = value.replace(/\D/g, '');
    if (digits.length === 11 && digits.startsWith('0')) {
      return `234${digits.slice(1)}`;
    }
    return digits;
  };

  const buildOrderMessage = () => {
    const shopName = publicSettings?.shop_name ? ` for ${publicSettings.shop_name}` : '';
    const checkoutUrl = typeof window !== 'undefined' ? `${window.location.origin}/checkout` : '';
    const lines = [
      `Checkout order request${shopName}`,
      '',
      'Items:',
      ...items.map((item) => {
        const price = (item.product.discount_price || item.product.price) * item.quantity;
        return `- ${item.product.name} x${item.quantity} = ${formatCurrency(price)}`;
      }),
      '',
      `Subtotal: ${formatCurrency(total)}`,
      `Delivery: ${deliveryFee === 0 ? 'Free' : formatCurrency(deliveryFee)}`,
      `Total: ${formatCurrency(total + deliveryFee)}`,
      '',
      'Delivery details:',
      `Address: ${formData.delivery_address || '-'}`,
      `City: ${formData.delivery_city || '-'}`,
      `State: ${formData.delivery_state || '-'}`,
      `Notes: ${formData.delivery_notes || '-'}`,
      `Payment: ${paymentMethod === 'cash_on_delivery' ? 'Cash on Delivery' : 'Bank Transfer'}`,
    ];
    if (checkoutUrl) {
      lines.push('', `Checkout link: ${checkoutUrl}`);
    }
    return lines.join('\n');
  };

  const orderMessage = buildOrderMessage();
  const whatsappNumber = normalizeWhatsapp(publicSettings?.whatsapp);
  const whatsappUrl = whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(orderMessage)}` : '';
  const email = publicSettings?.email?.trim();
  const emailUrl = email
    ? `mailto:${email}?subject=${encodeURIComponent('Checkout Order Request')}&body=${encodeURIComponent(orderMessage)}`
    : '';

  const createOrder = useMutation({
    mutationFn: (data: Parameters<typeof ordersApi.createOrder>[0]) => ordersApi.createOrder(data),
    onSuccess: (order) => {
      clearCart();
      navigate(`/orders/${order.id}/confirmation`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createOrder.mutate({
      ...formData,
      payment_method: paymentMethod,
    });
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
        <Link to="/products" className="btn-primary">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Truck size={20} /> Delivery Address
            </h2>
            <div className="grid gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  required
                  value={formData.delivery_address}
                  onChange={(e) => setFormData({ ...formData, delivery_address: e.target.value })}
                  className="input-field"
                  placeholder="Street address"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={formData.delivery_city}
                    onChange={(e) => setFormData({ ...formData, delivery_city: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={formData.delivery_state}
                    onChange={(e) => setFormData({ ...formData, delivery_state: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Notes (optional)</label>
                <textarea
                  value={formData.delivery_notes}
                  onChange={(e) => setFormData({ ...formData, delivery_notes: e.target.value })}
                  className="input-field"
                  rows={2}
                  placeholder="Any special instructions..."
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <CreditCard size={20} /> Payment Method
            </h2>
            <div className="space-y-3">
              <label className={`flex items-center p-4 border rounded-lg cursor-pointer ${paymentMethod === 'cash_on_delivery' ? 'border-primary bg-primary/5' : 'border-gray-200'}`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'cash_on_delivery'}
                  onChange={() => setPaymentMethod('cash_on_delivery')}
                  className="text-primary"
                />
                <div className="ml-3">
                  <p className="font-medium">Cash on Delivery</p>
                  <p className="text-sm text-gray-500">Pay when you receive your order</p>
                </div>
              </label>
              <label className={`flex items-center p-4 border rounded-lg cursor-pointer ${paymentMethod === 'bank_transfer' ? 'border-primary bg-primary/5' : 'border-gray-200'}`}>
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'bank_transfer'}
                  onChange={() => setPaymentMethod('bank_transfer')}
                  className="text-primary"
                />
                <div className="ml-3">
                  <p className="font-medium">Bank Transfer</p>
                  <p className="text-sm text-gray-500">Transfer directly to our bank account</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl p-6 shadow-sm sticky top-24">
            <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
              {items.map((item) => (
                <div key={item.product.id} className="flex justify-between text-sm">
                  <span className="text-gray-600">{item.product.name} x {item.quantity}</span>
                  <span className="font-medium">{formatCurrency((item.product.discount_price || item.product.price) * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-3 border-t pt-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">{formatCurrency(total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Delivery</span>
                <span className="font-medium">{deliveryFee === 0 ? 'Free' : formatCurrency(deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">{formatCurrency(total + deliveryFee)}</span>
              </div>
            </div>
            <button
              type="submit"
              disabled={createOrder.isPending}
              className="btn-primary w-full mt-6 flex items-center justify-center gap-2"
            >
              {createOrder.isPending ? (
                'Processing...'
              ) : (
                <>
                  <Lock size={18} /> Place Order
                </>
              )}
            </button>
            <div className="mt-4 space-y-2">
              <a
                href={whatsappUrl || undefined}
                target="_blank"
                rel="noreferrer"
                className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border ${whatsappUrl ? 'border-green-500 text-green-600 hover:bg-green-50' : 'border-gray-200 text-gray-400 cursor-not-allowed'}`}
                onClick={(e) => {
                  if (!whatsappUrl) e.preventDefault();
                }}
              >
                <MessageCircle size={18} />
                Order via WhatsApp
              </a>
              <a
                href={emailUrl || undefined}
                className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border ${emailUrl ? 'border-gray-300 text-gray-700 hover:bg-gray-50' : 'border-gray-200 text-gray-400 cursor-not-allowed'}`}
                onClick={(e) => {
                  if (!emailUrl) e.preventDefault();
                }}
              >
                <Mail size={18} />
                Email Order
              </a>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
