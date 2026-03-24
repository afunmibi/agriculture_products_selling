import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useCartStore } from '@/stores/cartStore';
import { settingsApi } from '@/api/settings';
import { Minus, Plus, Trash2, ShoppingBag, MessageCircle, Mail } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';

export default function Cart() {
  const { items, updateQuantity, removeItem, getTotal, clearCart } = useCartStore();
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
    const cartUrl = typeof window !== 'undefined' ? `${window.location.origin}/cart` : '';
    const lines = [
      `Cart order request${shopName}`,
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
    ];
    if (cartUrl) {
      lines.push('', `Cart link: ${cartUrl}`);
    }
    return lines.join('\n');
  };

  const orderMessage = buildOrderMessage();
  const whatsappNumber = normalizeWhatsapp(publicSettings?.whatsapp);
  const whatsappUrl = whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(orderMessage)}` : '';
  const email = publicSettings?.email?.trim();
  const emailUrl = email
    ? `mailto:${email}?subject=${encodeURIComponent('Cart Order Request')}&body=${encodeURIComponent(orderMessage)}`
    : '';

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
        <p className="text-gray-500 mb-8">Looks like you haven't added any products yet.</p>
        <Link to="/products" className="btn-primary">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.product.id} className="bg-white rounded-xl p-4 shadow-sm flex gap-4">
              <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                {item.product.primary_image ? (
                  <img src={item.product.primary_image.image_path} alt={item.product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl">🌾</div>
                )}
              </div>
              <div className="flex-1">
                <Link to={`/products/${item.product.slug}`} className="font-semibold text-gray-800 hover:text-primary">
                  {item.product.name}
                </Link>
                <p className="text-gray-500 text-sm">{item.product.category?.name}</p>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center border border-gray-300 rounded-lg">
                    <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="p-1 hover:bg-gray-100">
                      <Minus size={16} />
                    </button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="p-1 hover:bg-gray-100">
                      <Plus size={16} />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">
                      {formatCurrency((item.product.discount_price || item.product.price) * item.quantity)}
                    </p>
                    {item.product.discount_price && (
                      <p className="text-xs text-gray-400 line-through">
                        {formatCurrency(item.product.price * item.quantity)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <button onClick={() => removeItem(item.product.id)} className="text-gray-400 hover:text-red-500">
                <Trash2 size={20} />
              </button>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl p-6 shadow-sm sticky top-24">
            <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">{formatCurrency(total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Delivery</span>
                <span className="font-medium">{deliveryFee === 0 ? 'Free' : formatCurrency(deliveryFee)}</span>
              </div>
              <div className="border-t pt-3 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">{formatCurrency(total + deliveryFee)}</span>
              </div>
            </div>
            {total < freeDeliveryThreshold && (
              <p className="text-sm text-green-600 mb-4">Add {formatCurrency(freeDeliveryThreshold - total)} more for free delivery!</p>
            )}
            <Link to="/checkout" className="btn-primary w-full text-center block py-3">
              Proceed to Checkout
            </Link>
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
            <button onClick={clearCart} className="w-full mt-3 text-red-500 text-sm hover:underline">
              Clear Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
