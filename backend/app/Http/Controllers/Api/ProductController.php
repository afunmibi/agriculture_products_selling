<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['category', 'images', 'owner'])
            ->active()
            ->withAvg('reviews', 'rating')
            ->withCount('reviews');

        if ($request->search) {
            $query->search($request->search);
        }

        if ($request->category) {
            $query->byCategory($request->category);
        }

        if ($request->min_price) {
            $query->where('price', '>=', $request->min_price);
        }

        if ($request->max_price) {
            $query->where('price', '<=', $request->max_price);
        }

        if ($request->is_organic) {
            $query->organic();
        }

        $sort = $request->sort ?? 'newest';
        switch ($sort) {
            case 'price_asc':
                $query->orderBy('price', 'asc');
                break;
            case 'price_desc':
                $query->orderBy('price', 'desc');
                break;
            case 'popular':
                $query->orderBy('reviews_count', 'desc');
                break;
            default:
                $query->orderBy('posted_at', 'desc');
        }

        $products = $query->paginate($request->per_page ?? 12);

        return response()->json($products);
    }

    public function show($slug)
    {
        $product = Product::with(['category', 'images', 'tags', 'owner', 'reviews.buyer'])
            ->where('slug', $slug)
            ->active()
            ->firstOrFail();

        $product->loadAvg('reviews', 'rating');

        $related = Product::active()
            ->where('category_id', $product->category_id)
            ->where('id', '!=', $product->id)
            ->limit(4)
            ->get();

        return response()->json([
            'data' => $product,
            'related' => $related,
        ]);
    }

    public function featured(Request $request)
    {
        $products = Product::active()
            ->featured()
            ->with(['category', 'images', 'reviews'])
            ->withAvg('reviews', 'rating')
            ->limit($request->limit ?? 8)
            ->get();

        return response()->json($products);
    }
}