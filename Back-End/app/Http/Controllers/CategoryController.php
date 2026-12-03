<?php
namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    // GET /api/categories
    // Get all categories
    public function index()
    {
        $categories = Category::with('products')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Categories retrieved successfully',
            'data' => $categories
        ], 200);
    }

    // GET /api/categories/{id}
    // Get one category
    public function show(string $id)
    {
        $category = Category::with('products')
            ->findOrFail($id);

        return response()->json([
            'success' => true,
            'message' => 'Category retrieved successfully',
            'data' => $category
        ], 200);
    }

    // POST /api/categories
    // Create category
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'is_active' => 'required|boolean',
        ]);

        $slug = Str::slug($validated['name']);

        $slugExists = Category::where('slug', $slug)->exists();

        if ($slugExists) {
            return response()->json([
                'success' => false,
                'message' => 'This category name already exists.'
            ], 422);
        }

        $category = Category::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
            'is_active' => $validated['is_active'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Category created successfully',
            'data' => $category
        ], 201);
    }

    // PUT/PATCH /api/categories/{id}
    // Update category
    public function update(Request $request, string $id)
    {
        $category = Category::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|nullable|string',
            'is_active' => 'sometimes|required|boolean',
        ]);

        if (isset($validated['name'])) {
            $slug = Str::slug($validated['name']);

            $slugExists = Category::where('slug', $slug)
                ->where('id', '!=', $category->id)
                ->exists();

            if ($slugExists) {
                return response()->json([
                    'success' => false,
                    'message' => 'This category name already exists.'
                ], 422);
            }

            $validated['slug'] = $slug;
        }

        $category->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Category updated successfully',
            'data' => $category->load('products')
        ], 200);
    }

    // DELETE /api/categories/{id}
    // Delete category
    public function destroy(string $id)
    {
        $category = Category::findOrFail($id);

        $category->delete();

        return response()->json([
            'success' => true,
            'message' => 'Category deleted successfully'
        ], 200);
    }
}
