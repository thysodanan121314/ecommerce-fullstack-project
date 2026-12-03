<?php
namespace App\Http\Controllers;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\Request;

class CartItemController extends Controller
{
    // GET /api/cart-items
    public function index(Request $request)
    {
        $cart = Cart::firstOrCreate([
            'user_id' => $request->user()->id
        ]);

        $items = CartItem::with('product.images')
            ->where('cart_id', $cart->id)
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $items
        ], 200);
    }

    // GET /api/cart-items/{id}
    public function show(Request $request, string $id)
    {
        $cart = Cart::firstOrCreate([
            'user_id' => $request->user()->id
        ]);

        $item = CartItem::with('product.images')
            ->where('cart_id', $cart->id)
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $item
        ], 200);
    }

    // POST /api/cart-items
    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|integer|exists:products,id',
            'quantity' => 'required|integer|min:1',
        ]);

        $cart = Cart::firstOrCreate([
            'user_id' => $request->user()->id
        ]);

        $product = Product::findOrFail($validated['product_id']);

        if (!$product->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'This product is not available.'
            ], 422);
        }

        $existingItem = CartItem::where('cart_id', $cart->id)
            ->where('product_id', $product->id)
            ->first();

        $newQuantity = ($existingItem?->quantity ?? 0)
            + $validated['quantity'];

        if ($newQuantity > $product->stock) {
            return response()->json([
                'success' => false,
                'message' => 'Requested quantity exceeds available stock.'
            ], 422);
        }

        $item = CartItem::updateOrCreate(
            [
                'cart_id' => $cart->id,
                'product_id' => $product->id,
            ],
            [
                'quantity' => $newQuantity,
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Product added to cart successfully',
            'data' => $item->load('product')
        ], 201);
    }

    // PUT/PATCH /api/cart-items/{id}
    public function update(Request $request, string $id)
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:1',
        ]);

        $cart = Cart::firstOrCreate([
            'user_id' => $request->user()->id
        ]);

        $item = CartItem::where('cart_id', $cart->id)
            ->findOrFail($id);

        $product = Product::findOrFail($item->product_id);

        if (!$product->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'This product is not available.'
            ], 422);
        }

        if ($validated['quantity'] > $product->stock) {
            return response()->json([
                'success' => false,
                'message' => 'Requested quantity exceeds available stock.'
            ], 422);
        }

        $item->update([
            'quantity' => $validated['quantity']
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Cart item updated successfully',
            'data' => $item->load('product')
        ], 200);
    }

    // DELETE /api/cart-items/{id}
    public function destroy(Request $request, string $id)
    {
        $cart = Cart::firstOrCreate([
            'user_id' => $request->user()->id
        ]);

        $item = CartItem::where('cart_id', $cart->id)
            ->findOrFail($id);

        $item->delete();

        return response()->json([
            'success' => true,
            'message' => 'Cart item removed successfully'
        ], 200);
    }
}
