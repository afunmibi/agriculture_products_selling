import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { wishlistApi } from '@/api/reviews';
import { useCartStore } from '@/stores/cartStore';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';

export default function Wishlist() {
  const queryClient = useQueryClient();
  const { addItem } = useCartStore();

  const { data: wishlistItems = [], isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: wishlistApi.getWishlist,
  });

  const removeMutation = useMutation({
    mutationFn: (productId: number) => wishlistApi.removeFromWishlist(productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  });

  if (isLoading) {
    return <div className="max-w-7xl mx-auto px-4 py-8">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">My Wishlist</h1>

      {wishlistItems.length === 0 ? (
        <div className="text-center py-16">
          <Heart size={64} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-xl font-semibold text-gray-600 mb-2">Your wishlist is empty</h2>
          <p className="text-gray-500 mb-4">Save products you like to your wishlist!</p>
          <Link to="/products" className="btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlistItems.map((item) => (
            <div key={item.product.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="aspect-square bg-gray-100 relative">
                {item.product.primary_image ? (
                  <img src={item.product.primary_image.image_path} alt={item.product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-6xl">🌾</div>
                )}
                <button
                  onClick={() => removeMutation.mutate(item.product.id)}
                  className="absolute top-3 right-3 p-2 bg-white rounded-full shadow"
                >
                  <Trash2 size={18} className="text-red-500" />
                </button>
              </div>
              <div className="p-4">
                <Link to={`/products/${item.product.slug}`} className="font-semibold text-gray-800 hover:text-primary">
                  {item.product.name}
                </Link>
                <p className="text-primary font-bold mt-1">{formatCurrency(item.product.discount_price || item.product.price)}</p>
                <button
                  onClick={() => addItem(item.product)}
                  className="w-full mt-3 btn-primary flex items-center justify-center gap-2"
                >
                  <ShoppingCart size={18} /> Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}