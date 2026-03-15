<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $owner = User::create([
            'name' => 'AgriMarket Owner',
            'email' => 'owner@agrimarket.com',
            'password' => Hash::make('password'),
            'phone' => '+2341234567890',
        ]);
        $owner->assignRole('owner');

        $buyer = User::create([
            'name' => 'John Buyer',
            'email' => 'buyer@example.com',
            'password' => Hash::make('password'),
            'phone' => '+2341234567891',
        ]);
        $buyer->assignRole('buyer');
    }
}
