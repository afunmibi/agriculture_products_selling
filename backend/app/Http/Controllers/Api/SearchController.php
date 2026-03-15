<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class SearchController extends controller
{
    public function suggestions(Request $request)
    {
        $query = $request->q ?? '';

        $suggestions = Product::active()
            ->where('name', 'like', "%{$query}%")
            ->pluck('name')
            ->take(5);

        return response()->json(['suggestions' => $suggestions]);
    }

    public function index(Request $request)
    {
        $query = $request->q ?? '';

        $products = Product::active()
            ->with(['category', 'images', 'reviews'])
            ->withAvg('reviews', 'rating')
            ->where('name', 'like', "%{$query}%")
            ->orWhere('description', 'like', "%{$query}%")
            ->orderBy('posted_at', 'desc')
            ->paginate(12);

        return response()->json($products);
    }
}