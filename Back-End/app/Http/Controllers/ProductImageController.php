<?php
namespace App\Http\Controllers;

use App\Models\ProductImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProductImageController extends Controller
{
    // GET /api/product-images
    public function index()
    {
        $images = ProductImage::with('product')->latest()->get();

        return response()->json([
            'success' => true,
            'data' => $images
        ], 200);
    }

    // GET /api/product-images/{id}
    public function show(string $id)
    {
        $image = ProductImage::with('product')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $image
        ], 200);
    }

    // POST /api/product-images
    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_id' => 'required|exists:products,id',
            'image' => 'required|image|mimes:jpg,jpeg,png,webp|max:5120',
            'is_primary' => 'sometimes|boolean',
        ]);

        $path = $request->file('image')
            ->store('products', 'public');

        $isPrimary = filter_var(
            $validated['is_primary'] ?? false,
            FILTER_VALIDATE_BOOLEAN
        );

        $image = ProductImage::create([
            'product_id' => $validated['product_id'],
            'image_path' => $path,
            'is_primary' => $isPrimary,
        ]);

        if ($image->is_primary) {
            ProductImage::where('product_id', $image->product_id)
                ->where('id', '!=', $image->id)
                ->update(['is_primary' => false]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Product image uploaded successfully',
            'data' => $image
        ], 201);
    }

    // PUT/PATCH /api/product-images/{id}
    public function update(Request $request, string $id)
    {
        $image = ProductImage::findOrFail($id);

        $validated = $request->validate([
            'product_id' => 'sometimes|required|exists:products,id',
            'image' => 'sometimes|required|image|mimes:jpg,jpeg,png,webp|max:5120',
            'is_primary' => 'sometimes|required|boolean',
        ]);

        if ($request->hasFile('image')) {
            if ($image->image_path) {
                Storage::disk('public')->delete($image->image_path);
            }

            if (filter_var($validated['is_primary'] ?? false, FILTER_VALIDATE_BOOLEAN)) {
                ProductImage::where('product_id', $validated['product_id'] ?? $image->product_id)
                    ->where('id', '!=', $image->id)
                    ->update(['is_primary' => false]);
            }

            $validated['image_path'] = $request->file('image')
                ->store('products', 'public');

            unset($validated['image']);
        }

        $image->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Product image updated successfully',
            'data' => $image
        ], 200);
    }

    // DELETE /api/product-images/{id}
    public function destroy(string $id)
    {
        $image = ProductImage::findOrFail($id);

        if ($image->image_path) {
            Storage::disk('public')->delete($image->image_path);
        }

        $image->delete();

        return response()->json([
            'success' => true,
            'message' => 'Product image deleted successfully'
        ], 200);
    }
}
