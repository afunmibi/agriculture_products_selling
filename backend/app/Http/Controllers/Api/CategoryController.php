<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index()
    {
        $categories = Category::withCount('products')
            ->whereNull('parent_id')
            ->orderBy('name')
            ->get();

        return response()->json($categories);
    }

    public function show($slug)
    {
        $category = Category::with(['children.products', 'parent'])
            ->where('slug', $slug)
            ->firstOrFail();

        return response()->json($category);
    }
}