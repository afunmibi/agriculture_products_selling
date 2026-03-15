import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { productsApi, categoriesApi } from '@/api/products';
import { formatCurrency } from '@/utils/currency';
import { ArrowRight, Leaf, Truck, Shield, Star } from 'lucide-react';

export default function Home() {
  const { data: featuredProducts = [] } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => productsApi.getFeaturedProducts(8),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getCategories(),
  });

  const categoryIcons: Record<string, string> = {
    vegetables: '🥬',
    fruits: '🍎',
    grains: '🌾',
    dairy: '🥛',
    meat: '🥩',
    herbs: '🌿',
  };

  return (
    <div>
      <section className="relative bg-gradient-to-r from-primary to-primary-600 text-white py-20">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1920')] bg-cover bg-center opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Fresh From Farm to Your Table
            </h1>
            <p className="text-xl mb-8 text-gray-100">
              Discover the finest quality agricultural products directly from local farmers. 
              Organic, fresh, and delivered to your doorstep.
            </p>
            <Link to="/products" className="btn-accent inline-flex items-center gap-2 text-lg px-8 py-4">
              Shop Now <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.slice(0, 6).map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.slug}`}
                className="text-center p-6 rounded-xl border-2 border-gray-100 hover:border-primary hover:shadow-lg transition-all"
              >
                <div className="text-4xl mb-3">{categoryIcons[category.slug] || '🌱'}</div>
                <h3 className="font-semibold text-gray-800">{category.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-800">Featured Products</h2>
            <Link to="/products" className="text-primary hover:text-primary-600 flex items-center gap-1">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <Link key={product.id} to={`/products/${product.slug}`} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-shadow overflow-hidden">
                <div className="aspect-square bg-gray-100 relative">
                  {product.primary_image ? (
                    <img src={product.primary_image.image_path} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl">🌾</div>
                  )}
                  {product.is_organic && (
                    <span className="absolute top-3 left-3 bg-green-500 text-white text-xs px-2 py-1 rounded-full">Organic</span>
                  )}
                  {product.discount_price && (
                    <span className="absolute top-3 right-3 bg-accent text-white text-xs px-2 py-1 rounded-full">
                      {Math.round((1 - product.discount_price / product.price) * 100)}% OFF
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 mb-1 truncate">{product.name}</h3>
                  <p className="text-sm text-gray-500 mb-2">{product.category?.name}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      {product.discount_price ? (
                        <span className="text-lg font-bold text-primary">{formatCurrency(product.discount_price)}</span>
                      ) : (
                        <span className="text-lg font-bold text-primary">{formatCurrency(product.price)}</span>
                      )}
                      {product.discount_price && (
                        <span className="text-sm text-gray-400 line-through ml-2">{formatCurrency(product.price)}</span>
                      )}
                    </div>
                    <span className="text-xs text-gray-500">/{product.unit}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-2">
                    <Star size={14} className="text-yellow-400 fill-current" />
                    <span className="text-sm text-gray-600">{product.average_rating?.toFixed(1) || '0.0'}</span>
                    <span className="text-sm text-gray-400">({product.review_count || 0})</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose AgriMarket</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-8">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Leaf className="text-primary" size={32} />
              </div>
              <h3 className="text-xl font-semibold mb-3">100% Organic</h3>
              <p className="text-gray-600">All our products are certified organic and free from harmful chemicals.</p>
            </div>
            <div className="text-center p-8">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="text-primary" size={32} />
              </div>
              <h3 className="text-xl font-semibold mb-3">Farm to Door</h3>
              <p className="text-gray-600">Fresh products delivered directly from farms to your doorstep.</p>
            </div>
            <div className="text-center p-8">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="text-primary" size={32} />
              </div>
              <h3 className="text-xl font-semibold mb-3">Quality Guaranteed</h3>
              <p className="text-gray-600">We ensure the highest quality standards for all our agricultural products.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Subscribe to Our Newsletter</h2>
          <p className="text-xl mb-8 text-gray-200">Get fresh updates on new products and exclusive offers.</p>
          <form className="max-w-md mx-auto flex gap-4">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-6 py-3 rounded-lg text-gray-800"
            />
            <button type="submit" className="btn-accent px-8 py-3">
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}