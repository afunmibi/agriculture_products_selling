<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Order;
use App\Models\Category;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\Facades\Image;

class DashboardController extends Controller
{
    public function stats()
    {
        $user = auth()->user();
        
        $totalProducts = Product::where('user_id', $user->id)->count();
        $activeListings = Product::where('user_id', $user->id)->where('status', 'active')->count();
        $totalOrders = Order::whereHas('items.product', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->count();
        $pendingOrders = Order::whereHas('items.product', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->where('status', 'pending')->count();
        
        $thisMonth = now()->startOfMonth();
        $lastMonth = now()->subMonth()->startOfMonth();
        
        $revenueThisMonth = Order::whereHas('items.product', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->where('status', 'delivered')
          ->where('created_at', '>=', $thisMonth)
          ->sum('total_amount');
          
        $revenueLastMonth = Order::whereHas('items.product', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->where('status', 'delivered')
          ->whereBetween('created_at', [$lastMonth, $thisMonth])
          ->sum('total_amount');
          
        $revenueChange = $revenueLastMonth > 0 
            ? round((($revenueThisMonth - $revenueLastMonth) / $revenueLastMonth) * 100)
            : 0;

        return response()->json([
            'total_products' => $totalProducts,
            'active_listings' => $activeListings,
            'total_orders' => $totalOrders,
            'pending_orders' => $pendingOrders,
            'revenue_this_month' => $revenueThisMonth,
            'revenue_change' => $revenueChange,
        ]);
    }

    public function products(Request $request)
    {
        $query = Product::with(['category', 'images'])
            ->where('user_id', auth()->id());

        if ($request->id) {
            $query->where('id', $request->id);
        }

        if ($request->search) {
            $query->where('name', 'like', "%{$request->search}%");
        }

        if ($request->status) {
            $query->where('status', $request->status);
        }

        if ($request->category_id) {
            $query->where('category_id', $request->category_id);
        }

        $products = $query->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 10);

        return response()->json($products);
    }

    public function storeProduct(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'category_id' => 'required|exists:categories,id',
            'description' => 'required|string|min:50',
            'price' => 'required|numeric|min:0',
            'discount_price' => 'nullable|numeric|min:0',
            'unit' => 'required|in:kg,lb,piece,bunch,bag,liter,dozen',
            'stock_quantity' => 'required|integer|min:0',
            'min_order_quantity' => 'required|integer|min:1',
            'harvest_date' => 'nullable|date',
            'expiry_date' => 'nullable|date',
            'is_organic' => 'boolean',
            'status' => 'in:active,inactive,sold_out',
            'tags' => 'nullable|string',
            'images.*' => 'image|max:2048',
        ]);

        $data['user_id'] = auth()->id();
        $data['slug'] = Str::slug($data['name']);
        $data['is_organic'] = $request->boolean('is_organic', false);
        $data['status'] = $data['status'] ?? 'active';
        $data['posted_at'] = now();

        $product = Product::create($data);

        if ($request->tags) {
            $tagNames = explode(',', $request->tags);
            foreach ($tagNames as $tagName) {
                $tagName = trim($tagName);
                if ($tagName) {
                    $tag = \App\Models\Tag::firstOrCreate(
                        ['name' => $tagName],
                        ['slug' => Str::slug($tagName)]
                    );
                    $product->tags()->attach($tag->id);
                }
            }
        }

        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $index => $image) {
                $path = $image->store("products/{$product->id}", 'public');
                
                $img = Image::make(storage_path("app/public/{$path}"));
                $img->resize(800, 600, function ($constraint) {
                    $constraint->aspectRatio();
                    $constraint->upsize();
                })->save();

                ProductImage::create([
                    'product_id' => $product->id,
                    'image_path' => $path,
                    'sort_order' => $index,
                    'is_primary' => $index === 0,
                ]);
            }
        }

        return response()->json($product->load(['category', 'images', 'tags']), 201);
    }

    public function updateProduct(Request $request, $id)
    {
        $product = Product::where('user_id', auth()->id())->findOrFail($id);

        $data = $request->validate([
            'name' => 'string|max:255',
            'category_id' => 'exists:categories,id',
            'description' => 'string|min:50',
            'price' => 'numeric|min:0',
            'discount_price' => 'nullable|numeric|min:0',
            'unit' => 'in:kg,lb,piece,bunch,bag,liter,dozen',
            'stock_quantity' => 'integer|min:0',
            'min_order_quantity' => 'integer|min:1',
            'harvest_date' => 'nullable|date',
            'expiry_date' => 'nullable|date',
            'is_organic' => 'boolean',
            'status' => 'in:active,inactive,sold_out',
            'tags' => 'nullable|string',
            'images.*' => 'image|max:2048',
        ]);

        $data['is_organic'] = $request->boolean('is_organic', $product->is_organic);

        $product->update($data);

        if ($request->tags) {
            $product->tags()->detach();
            $tagNames = explode(',', $request->tags);
            foreach ($tagNames as $tagName) {
                $tagName = trim($tagName);
                if ($tagName) {
                    $tag = \App\Models\Tag::firstOrCreate(
                        ['name' => $tagName],
                        ['slug' => Str::slug($tagName)]
                    );
                    $product->tags()->attach($tag->id);
                }
            }
        }

        if ($request->hasFile('images')) {
            $product->images()->delete();
            foreach ($request->file('images') as $index => $image) {
                $path = $image->store("products/{$product->id}", 'public');
                ProductImage::create([
                    'product_id' => $product->id,
                    'image_path' => $path,
                    'sort_order' => $index,
                    'is_primary' => $index === 0,
                ]);
            }
        }

        return response()->json($product->load(['category', 'images', 'tags']));
    }

    public function deleteProduct($id)
    {
        $product = Product::where('user_id', auth()->id())->findOrFail($id);
        $product->delete();

        return response()->json(['message' => 'Product deleted']);
    }

    public function restoreProduct($id)
    {
        $product = Product::onlyTrashed()->where('user_id', auth()->id())->findOrFail($id);
        $product->restore();

        return response()->json($product);
    }

    public function trashedProducts()
    {
        $products = Product::onlyTrashed()
            ->where('user_id', auth()->id())
            ->with(['category', 'images'])
            ->paginate(10);

        return response()->json($products);
    }

    public function toggleStatus($id)
    {
        $product = Product::where('user_id', auth()->id())->findOrFail($id);
        
        $product->status = $product->status === 'active' ? 'inactive' : 'active';
        $product->save();

        return response()->json($product);
    }

    public function orders(Request $request)
    {
        $query = Order::whereHas('items.product', function ($query) {
            $query->where('user_id', auth()->id());
        })->with(['buyer', 'items.product']);

        if ($request->status) {
            $query->where('status', $request->status);
        }

        $orders = $query->orderBy('created_at', 'desc')->paginate(10);

        return response()->json($orders);
    }

    public function updateOrderStatus(Request $request, $id)
    {
        $order = Order::whereHas('items.product', function ($query) {
            $query->where('user_id', auth()->id());
        })->findOrFail($id);

        $request->validate([
            'status' => 'required|in:pending,confirmed,processing,shipped,delivered,cancelled,refunded',
        ]);

        $order->update(['status' => $request->status]);

        return response()->json($order);
    }

    public function categories()
    {
        $categories = Category::withCount('products')->get();
        return response()->json($categories);
    }

    public function storeCategory(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'icon' => 'nullable|string',
            'parent_id' => 'nullable|exists:categories,id',
        ]);

        $data['slug'] = Str::slug($data['name']);

        $category = Category::create($data);

        return response()->json($category, 201);
    }

    public function updateCategory(Request $request, $id)
    {
        $category = Category::findOrFail($id);

        $data = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'icon' => 'nullable|string',
            'parent_id' => 'nullable|exists:categories,id',
        ]);

        if (isset($data['name']) && $data['name'] !== $category->name) {
            $data['slug'] = Str::slug($data['name']);
        }

        $category->update($data);

        return response()->json($category);
    }

    public function deleteCategory($id)
    {
        $category = Category::findOrFail($id);
        
        if ($category->products()->count() > 0) {
            return response()->json(['message' => 'Cannot delete category with products'], 400);
        }

        $category->delete();

        return response()->json(['message' => 'Category deleted']);
    }

    public function settings()
    {
        $settings = Setting::all()->pluck('setting_value', 'setting_key');
        return response()->json($settings);
    }

    public function updateSettings(Request $request)
    {
        foreach ($request->all() as $key => $value) {
            Setting::updateOrCreate(['setting_key' => $key], ['setting_value' => $value, 'setting_group' => 'general']);
        }

        return response()->json(['message' => 'Settings updated']);
    }

    public function publicSettings()
    {
        $settings = Setting::whereIn('setting_key', [
            'shop_name',
            'tagline',
            'delivery_fee',
            'free_delivery_threshold',
            'whatsapp',
            'email',
            'phone',
        ])->get()->pluck('setting_value', 'setting_key');
        return response()->json($settings);
    }

    public function analytics()
    {
        $user = auth()->user();

        $revenueByMonth = Order::whereHas('items.product', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->where('status', 'delivered')
          ->selectRaw('MONTH(created_at) as month, SUM(total_amount) as revenue')
          ->groupBy('month')
          ->orderBy('month')
          ->limit(12)
          ->get();

        $ordersByStatus = Order::whereHas('items.product', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->selectRaw('status, COUNT(*) as count')
          ->groupBy('status')
          ->pluck('count', 'status');

        return response()->json([
            'revenue_by_month' => $revenueByMonth,
            'orders_by_status' => $ordersByStatus,
        ]);
    }
}
