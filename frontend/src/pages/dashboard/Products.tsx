import { useState } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardApi, DashboardStats } from '@/api/orders';
import { categoriesApi } from '@/api/products';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Edit, Trash2, Plus, Search, Filter, Loader2, Image as ImageIcon } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';
import type { Product, Category } from '@/types';

const productSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  category_id: z.number().min(1, 'Category is required'),
  description: z.string().min(50, 'Description must be at least 50 characters'),
  price: z.number().min(0, 'Price must be positive'),
  discount_price: z.number().optional(),
  unit: z.enum(['kg', 'lb', 'piece', 'bunch', 'bag', 'liter', 'dozen']),
  stock_quantity: z.number().min(0),
  min_order_quantity: z.number().min(1),
  harvest_date: z.string().optional(),
  expiry_date: z.string().optional(),
  is_organic: z.boolean(),
  status: z.enum(['active', 'inactive', 'sold_out']),
  tags: z.string().optional(),
}).refine(data => data.category_id > 0, {
  message: 'Category is required',
  path: ['category_id'],
});

type ProductForm = z.infer<typeof productSchema>;

export default function DashboardProducts() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const isNew = location.pathname.includes('/new');
  const isEditing = !!id && !isNaN(Number(id));

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['dashboard-products', search, statusFilter, categoryFilter],
    queryFn: () => dashboardApi.getProducts({ search, status: statusFilter || undefined, category_id: categoryFilter ? Number(categoryFilter) : undefined }),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getCategories(),
  });

  const { data: product } = useQuery({
    queryKey: ['product', id],
    queryFn: () => dashboardApi.getProduct(Number(id)),
    enabled: isEditing && !!id,
  });

  const { register, handleSubmit, formState: { errors }, reset } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      category_id: undefined as unknown as number,
      description: '',
      price: undefined as unknown as number,
      unit: 'kg',
      stock_quantity: undefined as unknown as number,
      min_order_quantity: 1,
      is_organic: false,
      status: 'active',
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: ProductForm) => {
      const payload = {
        name: data.name,
        category_id: data.category_id,
        description: data.description,
        price: data.price,
        unit: data.unit,
        stock_quantity: data.stock_quantity || 0,
        min_order_quantity: data.min_order_quantity || 1,
        status: data.status || 'active',
        is_organic: data.is_organic ? 1 : 0,
        discount_price: data.discount_price || undefined,
        harvest_date: data.harvest_date || undefined,
        expiry_date: data.expiry_date || undefined,
        tags: data.tags || undefined,
      };
      return dashboardApi.createProduct(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-products'] });
      navigate('/dashboard/products');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: ProductForm) => {
      const payload = {
        name: data.name,
        category_id: data.category_id,
        description: data.description,
        price: data.price,
        unit: data.unit,
        stock_quantity: data.stock_quantity || 0,
        min_order_quantity: data.min_order_quantity || 1,
        status: data.status || 'active',
        is_organic: data.is_organic ? 1 : 0,
        discount_price: data.discount_price || undefined,
        harvest_date: data.harvest_date || undefined,
        expiry_date: data.expiry_date || undefined,
        tags: data.tags || undefined,
      };
      return dashboardApi.updateProduct(Number(id), payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard-products'] });
      navigate('/dashboard/products');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => dashboardApi.deleteProduct(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['dashboard-products'] }),
  });

  const onSubmit = (data: ProductForm) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  if (isNew) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Add New Product</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl p-6 shadow-sm space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
              <input {...register('name')} className="input-field" placeholder="Enter product name" />
              {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select {...register('category_id', { valueAsNumber: true })} className="input-field">
                <option value="">Select category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              {errors.category_id && <p className="text-red-500 text-sm">{errors.category_id.message}</p>}
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea {...register('description')} className="input-field" rows={4} placeholder="Enter product description (min 50 characters)" />
              {errors.description && <p className="text-red-500 text-sm">{errors.description.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
              <input {...register('price', { valueAsNumber: true })} type="number" step="0.01" className="input-field" placeholder="0.00" />
              {errors.price && <p className="text-red-500 text-sm">{errors.price.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Discount Price (optional)</label>
              <input {...register('discount_price', { valueAsNumber: true })} type="number" step="0.01" className="input-field" placeholder="0.00" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
              <select {...register('unit')} className="input-field">
                <option value="kg">kg</option>
                <option value="lb">lb</option>
                <option value="piece">piece</option>
                <option value="bunch">bunch</option>
                <option value="bag">bag</option>
                <option value="liter">liter</option>
                <option value="dozen">dozen</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
              <input {...register('stock_quantity', { valueAsNumber: true })} type="number" className="input-field" placeholder="0" />
              {errors.stock_quantity && <p className="text-red-500 text-sm">{errors.stock_quantity.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min Order Quantity</label>
              <input {...register('min_order_quantity', { valueAsNumber: true })} type="number" className="input-field" placeholder="1" />
              {errors.min_order_quantity && <p className="text-red-500 text-sm">{errors.min_order_quantity.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Harvest Date</label>
              <input {...register('harvest_date')} type="date" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
              <input {...register('expiry_date')} type="date" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select {...register('status')} className="input-field">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="sold_out">Sold Out</option>
              </select>
            </div>
            <div>
              <label className="flex items-center gap-2 mt-6">
                <input {...register('is_organic')} type="checkbox" className="rounded text-primary" />
                <span className="text-sm font-medium text-gray-700">Organic Product</span>
              </label>
            </div>
          </div>
          <div className="flex gap-4">
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              {createMutation.isPending ? <Loader2 className="animate-spin" /> : 'Create Product'}
            </button>
            <button type="button" onClick={() => navigate('/dashboard/products')} className="px-4 py-2 border border-gray-300 rounded-lg">Cancel</button>
          </div>
        </form>
      </div>
    );
  }

  if (isEditing && product) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Edit Product</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl p-6 shadow-sm space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
              <input {...register('name', { value: product.name })} className="input-field" defaultValue={product.name} />
              {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select {...register('category_id', { valueAsNumber: true })} className="input-field" defaultValue={product.category_id}>
                <option value="">Select category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea {...register('description')} className="input-field" rows={4} defaultValue={product.description} />
              {errors.description && <p className="text-red-500 text-sm">{errors.description.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
              <input {...register('price', { valueAsNumber: true })} type="number" step="0.01" className="input-field" defaultValue={product.price} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Discount Price</label>
              <input {...register('discount_price', { valueAsNumber: true })} type="number" step="0.01" className="input-field" defaultValue={product.discount_price} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
              <select {...register('unit')} className="input-field" defaultValue={product.unit}>
                <option value="kg">kg</option>
                <option value="lb">lb</option>
                <option value="piece">piece</option>
                <option value="bunch">bunch</option>
                <option value="bag">bag</option>
                <option value="liter">liter</option>
                <option value="dozen">dozen</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
              <input {...register('stock_quantity', { valueAsNumber: true })} type="number" className="input-field" defaultValue={product.stock_quantity} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min Order Quantity</label>
              <input {...register('min_order_quantity', { valueAsNumber: true })} type="number" className="input-field" defaultValue={product.min_order_quantity} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Harvest Date</label>
              <input {...register('harvest_date')} type="date" className="input-field" defaultValue={product.harvest_date} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
              <input {...register('expiry_date')} type="date" className="input-field" defaultValue={product.expiry_date} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select {...register('status')} className="input-field" defaultValue={product.status}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="sold_out">Sold Out</option>
              </select>
            </div>
            <div>
              <label className="flex items-center gap-2 mt-6">
                <input {...register('is_organic')} type="checkbox" defaultChecked={product.is_organic} className="rounded text-primary" />
                <span className="text-sm font-medium text-gray-700">Organic Product</span>
              </label>
            </div>
          </div>
          <div className="flex gap-4">
            <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="btn-primary">
              {createMutation.isPending || updateMutation.isPending ? <Loader2 className="animate-spin" /> : 'Save Changes'}
            </button>
            <button type="button" onClick={() => navigate('/dashboard/products')} className="px-4 py-2 border border-gray-300 rounded-lg">Cancel</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Products</h1>
        <Link to="/dashboard/products/new" className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Add Product
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="sold_out">Sold Out</option>
          </select>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="input-field w-auto">
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Product</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Category</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Price</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Stock</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Status</th>
              <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading ? (
              <tr><td colSpan={6} className="px-6 py-8 text-center"><Loader2 className="animate-spin mx-auto" /></td></tr>
            ) : productsData?.data.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                      {product.primary_image ? (
                        <img src={product.primary_image.image_path?.startsWith('http') ? product.primary_image.image_path : `/storage/${product.primary_image.image_path}`} alt="" className="w-full h-full object-cover rounded-lg" />
                      ) : product.image ? (
                        <img src={product.image} alt="" className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <ImageIcon className="text-gray-400" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{product.name}</p>
                      <p className="text-sm text-gray-500">{product.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600">{product.category?.name}</td>
                <td className="px-6 py-4">
                  {product.discount_price ? (
                    <><span className="font-medium">{formatCurrency(product.discount_price)}</span> <span className="text-gray-400 line-through text-sm">{formatCurrency(product.price)}</span></>
                  ) : <span className="font-medium">{formatCurrency(product.price)}</span>}
                </td>
                <td className="px-6 py-4 text-gray-600">{product.stock_quantity}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    product.status === 'active' ? 'bg-green-100 text-green-700' :
                    product.status === 'sold_out' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {product.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Link to={`/dashboard/products/${product.id}/edit`} className="p-2 text-gray-400 hover:text-primary">
                      <Edit size={18} />
                    </Link>
                    <button onClick={() => { if (confirm('Delete this product?')) deleteMutation.mutate(product.id); }} className="p-2 text-gray-400 hover:text-red-500">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}