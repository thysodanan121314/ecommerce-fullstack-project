<?php
namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Models\Category;
use App\Models\User;

class OrderController extends Controller
{
    public function dashboard()
    {
        $recentOrders = Order::with(['user', 'items'])
            ->latest()
            ->limit(8)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'total_products' => Product::count(),
                'total_categories' => Category::count(),
                'total_orders' => Order::count(),
                'total_customers' => User::where('role', 'customer')->count(),
                'total_sales' => (float) Order::whereIn('status', ['completed', 'delivered'])
                    ->sum('total_amount'),
                'recent_orders' => $recentOrders,
            ],
        ]);
    }

    public function adminIndex()
    {
        return response()->json([
            'success' => true,
            'data' => Order::with(['user', 'items'])->latest()->get(),
        ]);
    }

    // GET /api/orders
    // Return orders belonging to the logged-in customer
    public function index(Request $request)
    {
        $orders = Order::with('items')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $orders
        ], 200);
    }

    // GET /api/orders/{id}
    public function show(Request $request, string $id)
    {
        $order = Order::with('items')
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $order
        ], 200);
    }

    // POST /api/orders
    public function store(Request $request)
    {
        $validated = $request->validate([
            'shipping_address' => 'required|string',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|integer|distinct|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        $order = DB::transaction(function () use ($request, $validated) {

            $total = 0;
            $orderItems = [];

            foreach ($validated['items'] as $item) {
                $product = Product::where('is_active', true)
                    ->lockForUpdate()
                    ->findOrFail($item['product_id']);

                if ($product->stock < $item['quantity']) {
                    abort(422, "Insufficient stock for {$product->name}.");
                }

                $price = (float) $product->price;
                $subtotal = $price * $item['quantity'];

                $total += $subtotal;

                $orderItems[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'price' => $price,
                    'quantity' => $item['quantity'],
                    'subtotal' => $subtotal,
                ];

                $product->decrement('stock', $item['quantity']);
            }

            $order = Order::create([
                'user_id' => $request->user()->id,
                'order_number' => 'ORD-' . Str::upper(Str::random(12)),
                'total_amount' => $total,
                'status' => 'pending',
                'shipping_address' => $validated['shipping_address'],
            ]);

            $order->items()->createMany($orderItems);

            return $order;
        });

        return response()->json([
            'success' => true,
            'message' => 'Order created successfully',
            'data' => $order->load('items')
        ], 201);
    }

    // PUT/PATCH /api/orders/{id}
    // Customer can update their shipping address while pending
    public function update(Request $request, string $id)
    {
        if ($request->user()->role === 'admin') {
            $validated = $request->validate([
                'status' => 'required|in:pending,processing,shipped,completed,cancelled',
            ]);

            $order = Order::findOrFail($id);
            $order->update($validated);

            return response()->json([
                'success' => true,
                'message' => 'Order status updated successfully',
                'data' => $order->load(['user', 'items']),
            ]);
        }

        $order = Order::where('user_id', $request->user()->id)
            ->findOrFail($id);

        if ($order->status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => 'Only pending orders can be updated.'
            ], 422);
        }

        $validated = $request->validate([
            'shipping_address' => 'sometimes|required|string',
        ]);

        $order->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Order updated successfully',
            'data' => $order->load('items')
        ], 200);
    }

    // DELETE /api/orders/{id}
    // Customer can cancel a pending order
    public function destroy(Request $request, string $id)
    {
        $order = Order::where('user_id', $request->user()->id)
            ->findOrFail($id);

        if ($order->status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => 'Only pending orders can be cancelled.'
            ], 422);
        }

        DB::transaction(function () use ($order) {
            foreach ($order->items as $item) {
                if ($item->product_id) {
                    Product::whereKey($item->product_id)
                        ->increment('stock', $item->quantity);
                }
            }

            // Order items are deleted through cascadeOnDelete().
            $order->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'Order cancelled successfully'
        ], 200);
    }
}
