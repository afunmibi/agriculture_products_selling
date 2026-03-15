<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Models\OrderItem;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index(Request $request, $productId)
    {
        $reviews = Review::where('product_id', $productId)
            ->approved()
            ->with('buyer')
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        $breakdown = Review::where('product_id', $productId)
            ->approved()
            ->selectRaw('rating, COUNT(*) as count')
            ->groupBy('rating')
            ->pluck('count', 'rating')
            ->toArray();

        return response()->json([
            'data' => $reviews,
            'rating_breakdown' => $breakdown,
        ]);
    }

    public function store(Request $request, $productId)
    {
        $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        $hasPurchased = OrderItem::whereHas('order', function ($query) use ($request) {
            $query->where('buyer_id', $request->user()->id)
                  ->where('status', 'delivered');
        })->where('product_id', $productId)->exists();

        if (!$hasPurchased) {
            return response()->json(['message' => 'You must purchase this product to leave a review'], 403);
        }

        $existingReview = Review::where('product_id', $productId)
            ->where('buyer_id', $request->user()->id)
            ->exists();

        if ($existingReview) {
            return response()->json(['message' => 'You have already reviewed this product'], 400);
        }

        $review = Review::create([
            'product_id' => $productId,
            'buyer_id' => $request->user()->id,
            'rating' => $request->rating,
            'comment' => $request->comment,
        ]);

        return response()->json($review->load('buyer'), 201);
    }

    public function canReview(Request $request, $productId)
    {
        $hasPurchased = OrderItem::whereHas('order', function ($query) use ($request) {
            $query->where('buyer_id', $request->user()->id)
                  ->where('status', 'delivered');
        })->where('product_id', $productId)->exists();

        $hasReviewed = Review::where('product_id', $productId)
            ->where('buyer_id', $request->user()->id)
            ->exists();

        return response()->json([
            'can_review' => $hasPurchased && !$hasReviewed,
            'has_reviewed' => $hasReviewed,
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $review = Review::findOrFail($id);

        if ($review->buyer_id !== $request->user()->id && !$request->user()->hasRole('owner')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $review->delete();

        return response()->json(['message' => 'Review deleted']);
    }
}