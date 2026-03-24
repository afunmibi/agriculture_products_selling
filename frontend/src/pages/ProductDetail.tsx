import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/api/products';
import { reviewsApi } from '@/api/reviews';
import { settingsApi } from '@/api/settings';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import { Star, Heart, ShoppingCart, ChevronLeft, ChevronRight, Minus, Plus, MessageCircle, Truck, Shield } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { addItem } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'reviews' | 'shipping'>('description');

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productsApi.getProduct(slug!),
    enabled: !!slug,
  });

  const { data: relatedProducts = [] } = useQuery({
    queryKey: ['related-products', product?.id],
    queryFn: () => productsApi.getRelatedProducts(product!.id, 4),
    enabled: !!product?.id,
  });

  const { data: publicSettings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: settingsApi.getPublicSettings,
  });

  const { data: reviewsData } = useQuery({
    queryKey: ['reviews', product?.id],
    queryFn: () => reviewsApi.getProductReviews(product!.id),
    enabled: !!product?.id,
  });

  const { data: canReviewData } = useQuery({
    queryKey: ['can-review', product?.id],
    queryFn: () => reviewsApi.canReview(product!.id),
    enabled: !!product?.id && isAuthenticated,
  });

  if (isLoading || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="aspect-square bg-gray-200 rounded-xl"></div>
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              <div className="h-6 bg-gray-200 rounded w-1/2"></div>
              <div className="h-10 bg-gray-200 rounded w-1/4"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [null];
  const currentImage = images[selectedImage];
  const parseSettingNumber = (value: string | undefined, fallback: number) => {
    const num = Number(value);
    return Number.isFinite(num) ? num : fallback;
  };
  const freeDeliveryThreshold = parseSettingNumber(publicSettings?.free_delivery_threshold, 50);

  const handleAddToCart = () => {
    addItem(product, quantity);
  };

  const units: Record<string, string> = {
    kg: 'kg',
    lb: 'lb',
    piece: 'piece',
    bunch: 'bunch',
    bag: 'bag',
    liter: 'liter',
    dozen: 'dozen',
  };

  const handleWhatsApp = () => {
    const message = `Hi, I'm interested in ${product.name}. Quantity: ${quantity}. Price: ${formatCurrency((product.discount_price || product.price) * quantity)}`;
    const phone = '1234567890';
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-primary">Home</Link>
        <ChevronRight size={16} />
        <Link to="/products" className="hover:text-primary">Products</Link>
        <ChevronRight size={16} />
        <Link to={`/products?category=${product.category?.slug}`} className="hover:text-primary">{product.category?.name}</Link>
        <ChevronRight size={16} />
        <span className="text-gray-800">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-2 gap-8 mb-12">
        <div className="space-y-4">
          <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden">
            {currentImage ? (
              <img src={currentImage.image_path} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-8xl">🌾</div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 ${selectedImage === i ? 'border-primary' : 'border-transparent'}`}
                >
                  {img ? <img src={img.image_path} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">🌾</div>}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">{product.name}</h1>
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-1">
              <Star size={20} className="text-yellow-400 fill-current" />
              <span className="font-semibold">{product.average_rating?.toFixed(1) || '0.0'}</span>
              <span className="text-gray-500">({product.review_count || 0} reviews)</span>
            </div>
            <span className="text-gray-300">|</span>
            <span className="text-gray-600">{product.category?.name}</span>
          </div>

          <div className="mb-6">
            {product.discount_price ? (
              <>
                <span className="text-3xl font-bold text-primary">{formatCurrency(product.discount_price)}</span>
                <span className="text-xl text-gray-400 line-through ml-3">{formatCurrency(product.price)}</span>
              </>
            ) : (
              <span className="text-3xl font-bold text-primary">{formatCurrency(product.price)}</span>
            )}
            <span className="text-gray-600 ml-2">/ {units[product.unit]}</span>
          </div>

          <div className="flex flex-wrap gap-3 mb-6">
            {product.is_organic && <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">Organic</span>}
            {product.harvest_date && <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-sm">Harvest: {new Date(product.harvest_date).toLocaleDateString()}</span>}
            {product.expiry_date && <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm">Expires: {new Date(product.expiry_date).toLocaleDateString()}</span>}
          </div>

          <div className="mb-6">
            <p className="text-gray-600 mb-2">
              {product.stock_quantity > 0 ? (
                <span className="text-green-600 font-medium">{product.stock_quantity} units available</span>
              ) : (
                <span className="text-red-600 font-medium">Out of stock</span>
              )}
            </p>
            <p className="text-sm text-gray-500">Minimum order: {product.min_order_quantity} {units[product.unit]}</p>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center border border-gray-300 rounded-lg">
              <button onClick={() => setQuantity(Math.max(product.min_order_quantity, quantity - 1))} className="p-3 hover:bg-gray-100">
                <Minus size={18} />
              </button>
              <span className="w-16 text-center font-semibold">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))} className="p-3 hover:bg-gray-100">
                <Plus size={18} />
              </button>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={product.status === 'sold_out'}
              className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <ShoppingCart size={20} /> Add to Cart
            </button>
            <button className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
              <Heart size={20} />
            </button>
          </div>

          <button onClick={handleWhatsApp} className="w-full bg-green-500 text-white py-3 rounded-lg hover:bg-green-600 transition-colors mb-4">
            Order via WhatsApp
          </button>

          <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Truck size={18} />
              <span>Fresh Delivery</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield size={18} />
              <span>Quality Guaranteed</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-12">
        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab('description')}
            className={`px-6 py-3 font-medium ${activeTab === 'description' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
          >
            Description
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-6 py-3 font-medium ${activeTab === 'reviews' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
          >
            Reviews ({product.review_count || 0})
          </button>
          <button
            onClick={() => setActiveTab('shipping')}
            className={`px-6 py-3 font-medium ${activeTab === 'shipping' ? 'border-b-2 border-primary text-primary' : 'text-gray-500'}`}
          >
            Shipping Info
          </button>
        </div>

        {activeTab === 'description' && (
          <div className="prose max-w-none">
            <p className="text-gray-600 whitespace-pre-line">{product.description || 'No description available.'}</p>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div>
            {reviewsData?.rating_breakdown && (
              <div className="bg-white rounded-xl p-6 mb-6">
                <h3 className="font-semibold mb-4">Rating Breakdown</h3>
                {[5, 4, 3, 2, 1].map((star) => {
                  const breakdown = reviewsData.rating_breakdown || {} as Record<number, number>;
                  const count = breakdown[star as keyof typeof breakdown] || 0;
                  const breakdownValues = Object.values(breakdown) as number[];
                  const total = breakdownValues.reduce((a, b) => a + b, 0);
                  const percentage = total ? (count / total) * 100 : 0;
                  return (
                    <div key={star} className="flex items-center gap-2 mb-2">
                      <span className="w-8">{star} ★</span>
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-yellow-400" style={{ width: `${percentage}%` }}></div>
                      </div>
                      <span className="w-12 text-right text-gray-500">{count}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-4">
              {reviewsData?.data.map((review) => (
                <div key={review.id} className="bg-white rounded-xl p-6">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white">
                        {review.buyer?.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium">{review.buyer?.name}</p>
                        <p className="text-sm text-gray-500">{new Date(review.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={16} className={i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'} />
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-600">{review.comment}</p>
                </div>
              ))}
              {reviewsData?.data.length === 0 && (
                <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review!</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'shipping' && (
          <div className="bg-white rounded-xl p-6">
            <h3 className="font-semibold mb-4">Shipping Information</h3>
            <div className="space-y-4 text-gray-600">
              <p>We deliver fresh agricultural products directly from farms to your doorstep.</p>
              <ul className="list-disc list-inside space-y-2">
                <li>Delivery within 2-3 business days</li>
                <li>Free delivery on orders above {formatCurrency(freeDeliveryThreshold)}</li>
                <li>Freshness guarantee - if not satisfied, get a full refund</li>
                <li>Delivery available in all major cities</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {relatedProducts.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-6">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <Link key={p.id} to={`/products/${p.slug}`} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-shadow overflow-hidden">
                <div className="aspect-square bg-gray-100">
                  {p.primary_image ? (
                    <img src={p.primary_image.image_path} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl">🌾</div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 truncate">{p.name}</h3>
                  <p className="text-primary font-bold">{formatCurrency(p.discount_price || p.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
