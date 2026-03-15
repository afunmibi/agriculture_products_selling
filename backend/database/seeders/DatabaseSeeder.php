<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Tag;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create permissions
        $permissions = [
            'manage-products',
            'manage-orders',
            'manage-users',
            'view-dashboard',
            'place-orders',
            'write-reviews',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }

        // Create roles
        $ownerRole = Role::firstOrCreate(['name' => 'owner']);
        $buyerRole = Role::firstOrCreate(['name' => 'buyer']);

        $ownerRole->givePermissionTo($permissions);
        $buyerRole->givePermissionTo(['place-orders', 'write-reviews']);

        // Create owner account
        $owner = User::firstOrCreate(
            ['email' => 'owner@agrimarket.com'],
            [
                'name' => 'Farm Owner',
                'password' => Hash::make('password'),
                'phone' => '+1234567890',
                'role' => 'owner',
                'is_active' => true,
            ]
        );
        $owner->assignRole('owner');

        // Create buyer accounts
        $buyers = [
            ['name' => 'John Buyer', 'email' => 'john@example.com'],
            ['name' => 'Jane Buyer', 'email' => 'jane@example.com'],
            ['name' => 'Bob Buyer', 'email' => 'bob@example.com'],
        ];

        foreach ($buyers as $buyerData) {
            $buyer = User::firstOrCreate(
                ['email' => $buyerData['email']],
                [
                    'name' => $buyerData['name'],
                    'password' => Hash::make('password'),
                    'phone' => '+1234567891',
                    'role' => 'buyer',
                    'is_active' => true,
                ]
            );
            $buyer->assignRole('buyer');
        }

        // Create categories
        $categories = [
            ['name' => 'Vegetables', 'slug' => 'vegetables', 'icon' => '🥬'],
            ['name' => 'Fruits', 'slug' => 'fruits', 'icon' => '🍎'],
            ['name' => 'Grains', 'slug' => 'grains', 'icon' => '🌾'],
            ['name' => 'Dairy', 'slug' => 'dairy', 'icon' => '🥛'],
            ['name' => 'Herbs', 'slug' => 'herbs', 'icon' => '🌿'],
        ];

        foreach ($categories as $catData) {
            Category::firstOrCreate(['slug' => $catData['slug']], $catData);
        }

        // Create tags
        $tags = ['Fresh', 'Organic', 'Local', 'Premium', 'Seasonal'];
        foreach ($tags as $tagName) {
            Tag::firstOrCreate(['name' => $tagName], ['slug' => \Illuminate\Support\Str::slug($tagName)]);
        }

        // Create sample products
        $products = [
            ['name' => 'Fresh Tomatoes', 'price' => 3.99, 'category' => 'vegetables', 'is_organic' => true, 'stock_quantity' => 100],
            ['name' => 'Organic Spinach', 'price' => 2.50, 'category' => 'vegetables', 'is_organic' => true, 'stock_quantity' => 50],
            ['name' => 'Red Apples', 'price' => 4.99, 'category' => 'fruits', 'is_organic' => false, 'stock_quantity' => 75],
            ['name' => 'Bananas', 'price' => 1.99, 'category' => 'fruits', 'is_organic' => false, 'stock_quantity' => 120],
            ['name' => 'Organic Rice', 'price' => 8.99, 'category' => 'grains', 'is_organic' => true, 'stock_quantity' => 40],
            ['name' => 'Fresh Milk', 'price' => 5.49, 'category' => 'dairy', 'is_organic' => false, 'stock_quantity' => 30],
            ['name' => 'Fresh Basil', 'price' => 1.99, 'category' => 'herbs', 'is_organic' => true, 'stock_quantity' => 25],
            ['name' => 'Organic Carrots', 'price' => 2.99, 'category' => 'vegetables', 'is_organic' => true, 'stock_quantity' => 60],
        ];

        foreach ($products as $productData) {
            $category = Category::where('slug', $productData['category'])->first();
            
            $product = Product::firstOrCreate(
                ['slug' => \Illuminate\Support\Str::slug($productData['name'])],
                [
                    'user_id' => $owner->id,
                    'category_id' => $category->id,
                    'name' => $productData['name'],
                    'description' => 'Fresh and quality ' . strtolower($productData['name']) . ' from local farms. Best quality guaranteed.',
                    'price' => $productData['price'],
                    'discount_price' => isset($productData['discount']) ? $productData['discount'] : null,
                    'unit' => 'kg',
                    'stock_quantity' => $productData['stock_quantity'],
                    'min_order_quantity' => 1,
                    'status' => 'active',
                    'is_organic' => $productData['is_organic'],
                    'is_featured' => true,
                    'posted_at' => now(),
                ]
            );

            // Attach random tags
            $product->tags()->attach(\App\Models\Tag::inRandomOrder()->limit(2)->pluck('id'));
        }
    }
}