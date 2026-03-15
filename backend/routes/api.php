<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\WishlistController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\SearchController;
use App\Http\Controllers\Api\NotificationController;

// Public Routes (no CSRF)
Route::middleware('api')->group(function () {
    Route::get('/health', fn () => response()->json(['status' => 'ok']));

    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/{slug}', [ProductController::class, 'show']);
    Route::get('/featured', [ProductController::class, 'featured']);
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/{slug}', [CategoryController::class, 'show']);
    Route::get('/search/suggestions', [SearchController::class, 'suggestions']);
    Route::get('/search', [SearchController::class, 'index']);

    // Auth Routes
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::patch('/profile', [AuthController::class, 'updateProfile']);
    Route::patch('/password', [AuthController::class, 'updatePassword']);
});

// Protected Routes
Route::middleware('auth:sanctum')->group(function () {
    // Orders
    Route::get('/orders', [OrderController::class, 'index']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders/{id}', [OrderController::class, 'show']);
    Route::patch('/orders/{id}/cancel', [OrderController::class, 'cancel']);

    // Reviews
    Route::get('/products/{id}/reviews', [ReviewController::class, 'index']);
    Route::post('/products/{id}/reviews', [ReviewController::class, 'store']);
    Route::get('/products/{id}/can-review', [ReviewController::class, 'canReview']);
    Route::delete('/reviews/{id}', [ReviewController::class, 'destroy']);

    // Wishlist
    Route::get('/wishlist', [WishlistController::class, 'index']);
    Route::post('/wishlist', [WishlistController::class, 'store']);
    Route::delete('/wishlist/{productId}', [WishlistController::class, 'destroy']);
    Route::get('/wishlist/check/{productId}', [WishlistController::class, 'check']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::patch('/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
});

// Owner Dashboard Routes (protected + owner role)
Route::middleware(['auth:sanctum', 'role:owner'])->prefix('dashboard')->group(function () {
    Route::get('/stats', [DashboardController::class, 'stats']);
    Route::get('/products', [DashboardController::class, 'products']);
    Route::post('/products', [DashboardController::class, 'storeProduct']);
    Route::put('/products/{id}', [DashboardController::class, 'updateProduct']);
    Route::post('/products/{id}', [DashboardController::class, 'updateProduct']);
    Route::delete('/products/{id}', [DashboardController::class, 'deleteProduct']);
    Route::post('/products/{id}/restore', [DashboardController::class, 'restoreProduct']);
    Route::patch('/products/{id}/toggle-status', [DashboardController::class, 'toggleStatus']);
    Route::get('/products/trash', [DashboardController::class, 'trashedProducts']);
    
    Route::get('/orders', [DashboardController::class, 'orders']);
    Route::patch('/orders/{id}/status', [DashboardController::class, 'updateOrderStatus']);
    
    Route::get('/categories', [DashboardController::class, 'categories']);
    Route::post('/categories', [DashboardController::class, 'storeCategory']);
    Route::put('/categories/{id}', [DashboardController::class, 'updateCategory']);
    Route::delete('/categories/{id}', [DashboardController::class, 'deleteCategory']);
    
    Route::get('/settings', [DashboardController::class, 'settings']);
    Route::put('/settings', [DashboardController::class, 'updateSettings']);
    
    Route::get('/analytics', [DashboardController::class, 'analytics']);
});

// Public Settings
Route::get('/settings/public', [DashboardController::class, 'publicSettings']);