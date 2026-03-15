import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { productsApi, categoriesApi } from '@/api/products';
import type { ProductFilters, Product } from '@/api/products';
import { formatCurrency } from '@/utils/currency';
import { Filter, Star, Heart, ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import { wishlistApi } from '@/api/reviews';

const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'popular', label: 'Most Popular' },
];

const units: Record<string, string> = {
  kg: 'kg',
  lb: 'lb',
  piece: 'pc',
  bunch: 'bunch',
  bag: 'bag',
  liter: 'L',
  dozen: 'doz',
};

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const { addItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  
  const filters: ProductFilters = {
    search: searchParams.get('search') || undefined,
    category: searchParams.get('category') || undefined,
    min_price: searchParams.get('min_price') ? Number(searchParams.get('min_price')) : undefined,
    max_price: searchParams.get('max_price') ? Number(searchParams.get('max_price')) : undefined,
    is_organic: searchParams.get('is_organic') === 'true' ? true : undefined,
    sort: (searchParams.get('sort') as ProductFilters['sort']) || 'newest',
    page: Number(searchParams.get('page')) || 1,
    per_page: 12,
  };

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => productsApi.getProducts(filters),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getCategories(),
  });

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete('page');
    setSearchParams(params);
  };

  const handleAddToCart = (product: Product) => {
    addItem(product);
  };

  const handleAddToWishlist = async (productId: number) => {
    if (!isAuthenticated) return;
    await wishlistApi.addToWishlist(productId);
  };

  const getStockBadge = (product: { stock_quantity: number; status: string }) => {
    if (product.status === 'sold_out' || product.stock_quantity === 0) {
      return <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded">Sold Out</span>;
    }
    if (product.stock_quantity < 10) {
      return <span className="bg-yellow-100 text-yellow-600 text-xs px-2 py-1 rounded">Low Stock</span>;
    }
    return <span className="bg-green-100 text-green-600 text-xs px-2 py-1 rounded">In Stock</span>;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className={`lg:w-64 ${showFilters ? 'block' : 'hidden'} lg:block`}>
          <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
            <h3 className="font-semibold text-lg mb-4">Filters</h3>
            
            <div className="mb-6">
              <h4 className="font-medium text-gray-700 mb-2">Category</h4>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="category"
                    checked={!searchParams.get('category')}
                    onChange={() => updateFilter('category', null)}
                    className="text-primary"
                  />
                  <span className="text-gray-600">All Categories</span>
                </label>
                {categories.map((cat) => (
                  <label key={cat.id} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="category"
                      checked={searchParams.get('category') === cat.slug}
                      onChange={() => updateFilter('category', cat.slug)}
                      className="text-primary"
                    />
                    <span className="text-gray-600">{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-medium text-gray-700 mb-2">Price Range</h4>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={searchParams.get('min_price') || ''}
                  onChange={(e) => updateFilter('min_price', e.target.value || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={searchParams.get('max_price') || ''}
                  onChange={(e) => updateFilter('max_price', e.target.value || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={searchParams.get('is_organic') === 'true'}
                  onChange={(e) => updateFilter('is_organic', e.target.checked ? 'true' : null)}
                  className="text-primary rounded"
                />
                <span className="text-gray-700">Organic Only</span>
              </label>
            </div>
          </div>
        </aside>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg"
              >
                <Filter size={18} /> Filters
              </button>
              <p className="text-gray-600">{productsData?.total || 0} products found</p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-gray-600">Sort by:</span>
              <select
                value={searchParams.get('sort') || 'newest'}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl h-80 animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {productsData?.data.map((product) => (
                <div key={product.id} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-shadow overflow-hidden group">
                  <div className="aspect-square bg-gray-100 relative">
                    {product.primary_image ? (
                      <img src={product.primary_image.image_path} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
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
                    <button
                      onClick={(e) => { e.preventDefault(); handleAddToWishlist(product.id); }}
                      className="absolute bottom-3 right-3 p-2 bg-white rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Heart size={18} className="text-gray-400 hover:text-red-500" />
                    </button>
                  </div>
                  <div className="p-4">
                    <Link to={`/products/${product.slug}`} className="block">
                      <h3 className="font-semibold text-gray-800 mb-1 truncate">{product.name}</h3>
                    </Link>
                    <p className="text-sm text-gray-500 mb-2">{product.category?.name}</p>
                    <div className="flex items-center justify-between mb-2">
                    <div>
                        {product.discount_price ? (
                          <>
                            <span className="text-lg font-bold text-primary">{formatCurrency(product.discount_price)}</span>
                            <span className="text-sm text-gray-400 line-through ml-2">{formatCurrency(product.price)}</span>
                          </>
                        ) : (
                          <span className="text-lg font-bold text-primary">{formatCurrency(product.price)}</span>
                        )}
                      </div>
                      <span className="text-xs text-gray-500">/{units[product.unit]}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      {getStockBadge(product)}
                      <div className="flex items-center gap-1">
                        <Star size={14} className="text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600">{product.average_rating?.toFixed(1) || '0.0'}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={product.status === 'sold_out'}
                      className="w-full mt-3 btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <ShoppingCart size={18} /> Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {productsData?.last_page && productsData.last_page > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: productsData.last_page }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => updateFilter('page', String(page))}
                  className={`w-10 h-10 rounded-lg ${
                    Number(searchParams.get('page') || 1) === page
                      ? 'bg-primary text-white'
                      : 'bg-white border border-gray-300'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}