<?php
namespace App\Http\Controllers;

use App\Models\OrderItem;

class OrderItemController extends Controller
{
    // GET /api/order-items
    public function index()
    {
        $items = OrderItem::with('order', 'product')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $items
        ], 200);
    }

    // GET /api/order-items/{id}
    public function show(string $id)
    {
        $item = OrderItem::with('order', 'product')
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $item
        ], 200);
    }

    // DELETE /api/order-items/{id}
    // Restrict this operation to authorized administrators.
    public function destroy(string $id)
    {
        $item = OrderItem::findOrFail($id);

        $item->delete();

        return response()->json([
            'success' => true,
            'message' => 'Order item deleted successfully'
        ], 200);
    }
}
