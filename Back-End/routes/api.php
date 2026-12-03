
<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\ProductController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductImageController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CartItemController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\OrderItemController;
use App\Http\Controllers\UserController;

// Public Routes
Route::post('/register', [UserController::class, 'register']);
Route::post('/login', [UserController::class, 'login']);

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{id}', [ProductController::class, 'show']);

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{id}', [CategoryController::class, 'show']);

// Authenticated Routes
Route::middleware('auth:sanctum')->group(function () {

    // Current User
    Route::get('/me', [UserController::class, 'me']);
    Route::post('/logout', [UserController::class, 'logout']);

    // Customer and Admin
    Route::middleware('role:customer,admin')->group(function () {

        // Cart
        Route::get('/cart', [CartController::class, 'index']);
        Route::post('/cart', [CartController::class, 'store']);

        Route::get('/cart-items', [CartItemController::class, 'index']);
        Route::post('/cart-items', [CartItemController::class, 'store']);
        Route::put('/cart-items/{id}', [CartItemController::class, 'update']);
        Route::delete('/cart-items/{id}', [CartItemController::class, 'destroy']);

        // Orders
        Route::get('/orders', [OrderController::class, 'index']);
        Route::get('/orders/{id}', [OrderController::class, 'show']);
        Route::post('/orders', [OrderController::class, 'store']);
        Route::delete('/orders/{id}', [OrderController::class, 'destroy']);

    });

    // Admin Only
    Route::middleware('role:admin')->group(function () {
        Route::get('/admin/dashboard', [OrderController::class, 'dashboard']);
        Route::get('/admin/orders', [OrderController::class, 'adminIndex']);
        Route::get('/admin/customers', [UserController::class, 'customers']);

        // Product Management
        Route::post('/products', [ProductController::class, 'store']);
        Route::put('/products/{id}', [ProductController::class, 'update']);
        Route::patch('/products/{id}', [ProductController::class, 'update']);
        Route::delete('/products/{id}', [ProductController::class, 'destroy']);

        // Category Management
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::put('/categories/{id}', [CategoryController::class, 'update']);
        Route::patch('/categories/{id}', [CategoryController::class, 'update']);
        Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

        // Product Images
        Route::apiResource('product-images', ProductImageController::class);

        // Order Management
        Route::put('/orders/{id}', [OrderController::class, 'update']);

        // Order Items
        Route::get('/order-items', [OrderItemController::class, 'index']);
        Route::get('/order-items/{id}', [OrderItemController::class, 'show']);
        Route::delete('/order-items/{id}', [OrderItemController::class, 'destroy']);

    });

});
