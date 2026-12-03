<?php
namespace App\Http\Controllers;

use App\Models\Cart;
use Illuminate\Http\Request;

class CartController extends Controller
{
    // GET /api/cart
    public function index(Request $request)
    {
        $cart = Cart::with('items.product.images')
            ->firstOrCreate([
                'user_id' => $request->user()->id
            ]);

        return response()->json([
            'success' => true,
            'data' => $cart
        ], 200);
    }

    // GET /api/cart/{id}
    public function show(Request $request, string $id)
    {
        $cart = Cart::with('items.product.images')
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $cart
        ], 200);
    }

    // POST /api/cart
    // Create a cart if the customer does not already have one.
    public function store(Request $request)
    {
        $cart = Cart::firstOrCreate([
            'user_id' => $request->user()->id
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Cart is ready',
            'data' => $cart->load('items.product')
        ], 200);
    }

    // PUT/PATCH /api/cart/{id}
    // Cart contents are managed by CartItemController.
    public function update(Request $request, string $id)
    {
        $cart = Cart::where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'message' => 'Update cart contents through CartItem endpoints',
            'data' => $cart->load('items.product')
        ], 200);
    }

    // DELETE /api/cart/{id}
    public function destroy(Request $request, string $id)
    {
        $cart = Cart::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $cart->delete();

        return response()->json([
            'success' => true,
            'message' => 'Cart deleted successfully'
        ], 200);
    }
}
