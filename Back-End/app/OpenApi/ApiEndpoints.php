<?php

namespace App\OpenApi;

use OpenApi\Attributes as OA;

#[OA\Post(
    path: '/api/register',
    operationId: 'registerUser',
    tags: ['Authentication'],
    summary: 'Register a customer account',
    description: 'Creates a user using the supplied name, email, and confirmed password, then returns a Sanctum personal access token. New users receive the default role configured by the database.',
    requestBody: new OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            type: 'object',
            required: ['name', 'email', 'password', 'password_confirmation'],
            properties: [
                new OA\Property(property: 'name', type: 'string', maxLength: 255, example: 'Jamie Doe'),
                new OA\Property(property: 'email', type: 'string', format: 'email', maxLength: 255, example: 'jamie@example.com'),
                new OA\Property(property: 'password', type: 'string', minLength: 8, format: 'password', example: 'password123'),
                new OA\Property(property: 'password_confirmation', type: 'string', format: 'password', example: 'password123'),
            ],
            example: [
                'name' => 'Jamie Doe',
                'email' => 'jamie@example.com',
                'password' => 'password123',
                'password_confirmation' => 'password123',
            ]
        )
    ),
    responses: [
        new OA\Response(
            response: 201,
            description: 'Registration successful',
            content: new OA\JsonContent(example: [
                'success' => true,
                'message' => 'Registration successful',
                'user' => ['id' => 1, 'name' => 'Jamie Doe', 'email' => 'jamie@example.com', 'role' => 'customer'],
                'token' => '1|example-token',
            ])
        ),
        new OA\Response(response: 422, description: 'Validation failed, including an email already in use')
    ]
)]
#[OA\Post(
    path: '/api/login',
    operationId: 'loginUser',
    tags: ['Authentication'],
    summary: 'Log in',
    description: 'Checks the supplied email and password and returns a Sanctum personal access token. Incorrect credentials are returned as a validation error.',
    requestBody: new OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            type: 'object',
            required: ['email', 'password'],
            properties: [
                new OA\Property(property: 'email', type: 'string', format: 'email', example: 'jamie@example.com'),
                new OA\Property(property: 'password', type: 'string', format: 'password', example: 'password123'),
            ],
            example: ['email' => 'jamie@example.com', 'password' => 'password123']
        )
    ),
    responses: [
        new OA\Response(
            response: 200,
            description: 'Login successful',
            content: new OA\JsonContent(example: [
                'success' => true,
                'message' => 'Login successful',
                'user' => ['id' => 1, 'name' => 'Jamie Doe', 'email' => 'jamie@example.com', 'role' => 'customer'],
                'token' => '1|example-token',
            ])
        ),
        new OA\Response(response: 422, description: 'Validation failed or credentials are incorrect')
    ]
)]
#[OA\Get(
    path: '/api/me',
    operationId: 'getCurrentUser',
    tags: ['Authentication'],
    summary: 'Get the authenticated user',
    description: 'Returns the user associated with the current Sanctum token.',
    security: [['sanctum' => []]],
    responses: [
        new OA\Response(
            response: 200,
            description: 'Authenticated user returned',
            content: new OA\JsonContent(example: [
                'success' => true,
                'user' => ['id' => 1, 'name' => 'Jamie Doe', 'email' => 'jamie@example.com', 'role' => 'customer'],
            ])
        ),
        new OA\Response(response: 401, description: 'Unauthenticated')
    ]
)]
#[OA\Post(
    path: '/api/logout',
    operationId: 'logoutUser',
    tags: ['Authentication'],
    summary: 'Log out',
    description: 'Deletes the current Sanctum access token. Other tokens belonging to the user are not deleted.',
    security: [['sanctum' => []]],
    responses: [
        new OA\Response(
            response: 200,
            description: 'Current token deleted',
            content: new OA\JsonContent(example: ['success' => true, 'message' => 'Logout successful'])
        ),
        new OA\Response(response: 401, description: 'Unauthenticated')
    ]
)]
#[OA\Get(
    path: '/api/products',
    operationId: 'listProducts',
    tags: ['Products'],
    summary: 'List products',
    description: 'Returns all products, newest first, with each product category and image collection. This route is public.',
    responses: [
        new OA\Response(
            response: 200,
            description: 'Products returned',
            content: new OA\JsonContent(example: [
                'success' => true,
                'data' => [[
                    'id' => 1,
                    'name' => 'Canvas Backpack',
                    'slug' => 'canvas-backpack',
                    'description' => 'Everyday backpack',
                    'price' => '49.99',
                    'stock' => 12,
                    'is_active' => true,
                    'category_id' => 1,
                    'created_at' => '2026-12-02T00:00:00.000000Z',
                    'updated_at' => '2026-12-02T00:00:00.000000Z',
                    'category' => null,
                    'images' => [],
                ]],
            ])
        )
    ]
)]
#[OA\Get(
    path: '/api/products/{id}',
    operationId: 'showProduct',
    tags: ['Products'],
    summary: 'Get a product',
    description: 'Returns one product with its category and images. The route is public; an unknown ID returns not found.',
    parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, description: 'Product ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    responses: [
        new OA\Response(
            response: 200,
            description: 'Product returned',
            content: new OA\JsonContent(example: [
                'success' => true,
                'data' => [
                    'id' => 1,
                    'name' => 'Canvas Backpack',
                    'slug' => 'canvas-backpack',
                    'description' => 'Everyday backpack',
                    'price' => '49.99',
                    'stock' => 12,
                    'is_active' => true,
                    'category_id' => 1,
                    'created_at' => '2026-12-02T00:00:00.000000Z',
                    'updated_at' => '2026-12-02T00:00:00.000000Z',
                    'category' => null,
                    'images' => [],
                ],
            ])
        ),
        new OA\Response(response: 404, description: 'Product not found')
    ]
)]
#[OA\Post(
    path: '/api/products',
    operationId: 'createProduct',
    tags: ['Products'],
    summary: 'Create a product',
    description: 'Creates a product. Requires a valid Sanctum token and the admin role.',
    security: [['sanctum' => []]],
    requestBody: new OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            type: 'object',
            required: ['name', 'slug', 'price', 'stock', 'is_active'],
            properties: [
                new OA\Property(property: 'name', type: 'string', maxLength: 255, example: 'Canvas Backpack'),
                new OA\Property(property: 'slug', type: 'string', maxLength: 255, example: 'canvas-backpack'),
                new OA\Property(property: 'description', type: 'string', nullable: true, example: 'Everyday backpack'),
                new OA\Property(property: 'price', type: 'number', format: 'float', minimum: 0, example: 49.99),
                new OA\Property(property: 'stock', type: 'integer', minimum: 0, example: 12),
                new OA\Property(property: 'is_active', type: 'boolean', example: true),
                new OA\Property(property: 'category_id', type: 'integer', nullable: true, example: 1),
            ],
            example: [
                'name' => 'Canvas Backpack',
                'slug' => 'canvas-backpack',
                'description' => 'Everyday backpack',
                'price' => 49.99,
                'stock' => 12,
                'is_active' => true,
                'category_id' => 1,
            ]
        )
    ),
    responses: [
        new OA\Response(
            response: 201,
            description: 'Product created',
            content: new OA\JsonContent(example: [
                'success' => true,
                'message' => 'Product created successfully',
                'data' => ['id' => 1, 'name' => 'Canvas Backpack', 'slug' => 'canvas-backpack', 'price' => '49.99', 'stock' => 12, 'is_active' => true, 'category_id' => 1],
            ])
        ),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 422, description: 'Validation failed')
    ]
)]
#[OA\Put(
    path: '/api/products/{id}',
    operationId: 'replaceProduct',
    tags: ['Products'],
    summary: 'Update a product',
    description: 'Updates the supplied product fields. This PUT route uses the same partial-update validation as PATCH and requires the admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, description: 'Product ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    requestBody: new OA\RequestBody(
        required: false,
        content: new OA\JsonContent(
            type: 'object',
            properties: [
                new OA\Property(property: 'name', type: 'string', maxLength: 255, example: 'Canvas Backpack'),
                new OA\Property(property: 'slug', type: 'string', maxLength: 255, example: 'canvas-backpack'),
                new OA\Property(property: 'description', type: 'string', nullable: true, example: 'Updated description'),
                new OA\Property(property: 'price', type: 'number', format: 'float', minimum: 0, example: 54.99),
                new OA\Property(property: 'stock', type: 'integer', minimum: 0, example: 10),
                new OA\Property(property: 'is_active', type: 'boolean', example: true),
                new OA\Property(property: 'category_id', type: 'integer', nullable: true, example: 1),
            ],
            example: ['price' => 54.99, 'stock' => 10]
        )
    ),
    responses: [
        new OA\Response(response: 200, description: 'Product updated', content: new OA\JsonContent(example: ['success' => true, 'message' => 'Product updated successfully', 'data' => ['id' => 1, 'price' => '54.99', 'stock' => 10]])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 404, description: 'Product not found'),
        new OA\Response(response: 422, description: 'Validation failed')
    ]
)]
#[OA\Patch(
    path: '/api/products/{id}',
    operationId: 'partiallyUpdateProduct',
    tags: ['Products'],
    summary: 'Partially update a product',
    description: 'Updates only the supplied product fields using the controller validation rules. Requires the admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, description: 'Product ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    requestBody: new OA\RequestBody(
        required: false,
        content: new OA\JsonContent(
            type: 'object',
            properties: [
                new OA\Property(property: 'name', type: 'string', maxLength: 255, example: 'Canvas Backpack'),
                new OA\Property(property: 'slug', type: 'string', maxLength: 255, example: 'canvas-backpack'),
                new OA\Property(property: 'description', type: 'string', nullable: true, example: 'Updated description'),
                new OA\Property(property: 'price', type: 'number', format: 'float', minimum: 0, example: 54.99),
                new OA\Property(property: 'stock', type: 'integer', minimum: 0, example: 10),
                new OA\Property(property: 'is_active', type: 'boolean', example: true),
                new OA\Property(property: 'category_id', type: 'integer', nullable: true, example: 1),
            ],
            example: ['price' => 54.99]
        )
    ),
    responses: [
        new OA\Response(response: 200, description: 'Product updated', content: new OA\JsonContent(example: ['success' => true, 'message' => 'Product updated successfully', 'data' => ['id' => 1, 'price' => '54.99', 'stock' => 12]])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 404, description: 'Product not found'),
        new OA\Response(response: 422, description: 'Validation failed')
    ]
)]
#[OA\Delete(
    path: '/api/products/{id}',
    operationId: 'deleteProduct',
    tags: ['Products'],
    summary: 'Delete a product',
    description: 'Deletes a product by ID. Requires the admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, description: 'Product ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    responses: [
        new OA\Response(response: 200, description: 'Product deleted', content: new OA\JsonContent(example: ['success' => true, 'message' => 'Product deleted successfully'])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 404, description: 'Product not found')
    ]
)]
#[OA\Get(
    path: '/api/categories',
    operationId: 'listCategories',
    tags: ['Categories'],
    summary: 'List categories',
    description: 'Returns all categories, newest first, with their products. This route is public.',
    responses: [
        new OA\Response(response: 200, description: 'Categories returned', content: new OA\JsonContent(example: [
            'success' => true,
            'message' => 'Categories retrieved successfully',
            'data' => [['id' => 1, 'name' => 'Bags', 'slug' => 'bags', 'description' => null, 'is_active' => true, 'products' => []]],
        ]))
    ]
)]
#[OA\Get(
    path: '/api/categories/{id}',
    operationId: 'showCategory',
    tags: ['Categories'],
    summary: 'Get a category',
    description: 'Returns one category and its products. This route is public.',
    parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, description: 'Category ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    responses: [
        new OA\Response(response: 200, description: 'Category returned', content: new OA\JsonContent(example: [
            'success' => true,
            'message' => 'Category retrieved successfully',
            'data' => ['id' => 1, 'name' => 'Bags', 'slug' => 'bags', 'description' => null, 'is_active' => true, 'products' => []],
        ])),
        new OA\Response(response: 404, description: 'Category not found')
    ]
)]
#[OA\Post(
    path: '/api/categories',
    operationId: 'createCategory',
    tags: ['Categories'],
    summary: 'Create a category',
    description: 'Creates a category and generates its slug from the supplied name. Requires the admin role.',
    security: [['sanctum' => []]],
    requestBody: new OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            type: 'object',
            required: ['name', 'is_active'],
            properties: [
                new OA\Property(property: 'name', type: 'string', maxLength: 255, example: 'Bags'),
                new OA\Property(property: 'description', type: 'string', nullable: true, example: 'Bags and backpacks'),
                new OA\Property(property: 'is_active', type: 'boolean', example: true),
            ],
            example: ['name' => 'Bags', 'description' => 'Bags and backpacks', 'is_active' => true]
        )
    ),
    responses: [
        new OA\Response(response: 201, description: 'Category created', content: new OA\JsonContent(example: ['success' => true, 'message' => 'Category created successfully', 'data' => ['id' => 1, 'name' => 'Bags', 'slug' => 'bags', 'description' => 'Bags and backpacks', 'is_active' => true]])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 422, description: 'Validation failed or the generated slug already exists')
    ]
)]
#[OA\Put(
    path: '/api/categories/{id}',
    operationId: 'replaceCategory',
    tags: ['Categories'],
    summary: 'Update a category',
    description: 'Updates the supplied category fields. This PUT route uses the same partial-update validation as PATCH and requires the admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, description: 'Category ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    requestBody: new OA\RequestBody(
        required: false,
        content: new OA\JsonContent(
            type: 'object',
            properties: [
                new OA\Property(property: 'name', type: 'string', maxLength: 255, example: 'Bags'),
                new OA\Property(property: 'description', type: 'string', nullable: true, example: 'Updated category description'),
                new OA\Property(property: 'is_active', type: 'boolean', example: true),
            ],
            example: ['name' => 'Travel Bags']
        )
    ),
    responses: [
        new OA\Response(response: 200, description: 'Category updated', content: new OA\JsonContent(example: ['success' => true, 'message' => 'Category updated successfully', 'data' => ['id' => 1, 'name' => 'Travel Bags', 'slug' => 'travel-bags', 'products' => []]])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 404, description: 'Category not found'),
        new OA\Response(response: 422, description: 'Validation failed or the generated slug already exists')
    ]
)]
#[OA\Patch(
    path: '/api/categories/{id}',
    operationId: 'partiallyUpdateCategory',
    tags: ['Categories'],
    summary: 'Partially update a category',
    description: 'Updates only the supplied category fields and regenerates the slug when the name changes. Requires the admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, description: 'Category ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    requestBody: new OA\RequestBody(
        required: false,
        content: new OA\JsonContent(
            type: 'object',
            properties: [
                new OA\Property(property: 'name', type: 'string', maxLength: 255, example: 'Travel Bags'),
                new OA\Property(property: 'description', type: 'string', nullable: true, example: 'Updated category description'),
                new OA\Property(property: 'is_active', type: 'boolean', example: false),
            ],
            example: ['is_active' => false]
        )
    ),
    responses: [
        new OA\Response(response: 200, description: 'Category updated', content: new OA\JsonContent(example: ['success' => true, 'message' => 'Category updated successfully', 'data' => ['id' => 1, 'name' => 'Bags', 'slug' => 'bags', 'is_active' => false, 'products' => []]])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 404, description: 'Category not found'),
        new OA\Response(response: 422, description: 'Validation failed or the generated slug already exists')
    ]
)]
#[OA\Delete(
    path: '/api/categories/{id}',
    operationId: 'deleteCategory',
    tags: ['Categories'],
    summary: 'Delete a category',
    description: 'Deletes a category by ID. Requires the admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, description: 'Category ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    responses: [
        new OA\Response(response: 200, description: 'Category deleted', content: new OA\JsonContent(example: ['success' => true, 'message' => 'Category deleted successfully'])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 404, description: 'Category not found')
    ]
)]
#[OA\Get(
    path: '/api/product-images',
    operationId: 'listProductImages',
    tags: ['Product Images'],
    summary: 'List product images',
    description: 'Returns product images, newest first, including each related product. Requires the admin role.',
    security: [['sanctum' => []]],
    responses: [
        new OA\Response(response: 200, description: 'Product images returned', content: new OA\JsonContent(example: [
            'success' => true,
            'data' => [['id' => 1, 'product_id' => 1, 'image_path' => 'products/backpack.jpg', 'is_primary' => true, 'product' => ['id' => 1, 'name' => 'Canvas Backpack']]],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator')
    ]
)]
#[OA\Post(
    path: '/api/product-images',
    operationId: 'uploadProductImage',
    tags: ['Product Images'],
    summary: 'Upload a product image',
    description: 'Uploads an image to the public products storage disk. The image must be JPG, JPEG, PNG, or WebP and no larger than 5120 KB (5 MB). Requires the admin role.',
    security: [['sanctum' => []]],
    requestBody: new OA\RequestBody(
        required: true,
        content: new OA\MediaType(
            mediaType: 'multipart/form-data',
            schema: new OA\Schema(
                type: 'object',
                required: ['product_id', 'image'],
                properties: [
                    new OA\Property(property: 'product_id', type: 'integer', example: 1),
                    new OA\Property(property: 'image', type: 'string', format: 'binary', description: 'JPG, JPEG, PNG, or WebP image; maximum 5120 KB'),
                    new OA\Property(property: 'is_primary', type: 'boolean', example: true, description: 'Optional; defaults to false'),
                ],
                example: ['product_id' => 1, 'is_primary' => true]
            )
        )
    ),
    responses: [
        new OA\Response(response: 201, description: 'Product image uploaded', content: new OA\JsonContent(example: [
            'success' => true,
            'message' => 'Product image uploaded successfully',
            'data' => ['id' => 1, 'product_id' => 1, 'image_path' => 'products/backpack.jpg', 'is_primary' => true],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 422, description: 'Validation failed, including unsupported image formats or files over 5120 KB')
    ]
)]
#[OA\Get(
    path: '/api/product-images/{product_image}',
    operationId: 'showProductImage',
    tags: ['Product Images'],
    summary: 'Get a product image',
    description: 'Returns one product image and its related product. Requires the admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'product_image', in: 'path', required: true, description: 'Product image ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    responses: [
        new OA\Response(response: 200, description: 'Product image returned', content: new OA\JsonContent(example: [
            'success' => true,
            'data' => ['id' => 1, 'product_id' => 1, 'image_path' => 'products/backpack.jpg', 'is_primary' => true, 'product' => ['id' => 1, 'name' => 'Canvas Backpack']],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 404, description: 'Product image not found')
    ]
)]
#[OA\Put(
    path: '/api/product-images/{product_image}',
    operationId: 'replaceProductImage',
    tags: ['Product Images'],
    summary: 'Update a product image',
    description: 'Updates the supplied product-image fields. The route accepts multipart form data; a replacement image, when supplied, must be JPG, JPEG, PNG, or WebP and at most 5120 KB (5 MB). Requires the admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'product_image', in: 'path', required: true, description: 'Product image ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    requestBody: new OA\RequestBody(
        required: false,
        content: new OA\MediaType(
            mediaType: 'multipart/form-data',
            schema: new OA\Schema(
                type: 'object',
                properties: [
                    new OA\Property(property: 'product_id', type: 'integer', example: 1),
                    new OA\Property(property: 'image', type: 'string', format: 'binary', description: 'Optional replacement image; JPG, JPEG, PNG, or WebP; maximum 5120 KB'),
                    new OA\Property(property: 'is_primary', type: 'boolean', example: false),
                ],
                example: ['product_id' => 1, 'is_primary' => false]
            )
        )
    ),
    responses: [
        new OA\Response(response: 200, description: 'Product image updated', content: new OA\JsonContent(example: [
            'success' => true,
            'message' => 'Product image updated successfully',
            'data' => ['id' => 1, 'product_id' => 1, 'image_path' => 'products/backpack.jpg', 'is_primary' => false],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 404, description: 'Product image not found'),
        new OA\Response(response: 422, description: 'Validation failed')
    ]
)]
#[OA\Patch(
    path: '/api/product-images/{product_image}',
    operationId: 'partiallyUpdateProductImage',
    tags: ['Product Images'],
    summary: 'Partially update a product image',
    description: 'Updates only the supplied product-image fields. A replacement image, when supplied, must be JPG, JPEG, PNG, or WebP and at most 5120 KB (5 MB). Requires the admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'product_image', in: 'path', required: true, description: 'Product image ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    requestBody: new OA\RequestBody(
        required: false,
        content: new OA\MediaType(
            mediaType: 'multipart/form-data',
            schema: new OA\Schema(
                type: 'object',
                properties: [
                    new OA\Property(property: 'product_id', type: 'integer', example: 1),
                    new OA\Property(property: 'image', type: 'string', format: 'binary', description: 'Optional replacement image; JPG, JPEG, PNG, or WebP; maximum 5120 KB'),
                    new OA\Property(property: 'is_primary', type: 'boolean', example: false),
                ],
                example: ['is_primary' => false]
            )
        )
    ),
    responses: [
        new OA\Response(response: 200, description: 'Product image updated', content: new OA\JsonContent(example: [
            'success' => true,
            'message' => 'Product image updated successfully',
            'data' => ['id' => 1, 'product_id' => 1, 'image_path' => 'products/backpack.jpg', 'is_primary' => false],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 404, description: 'Product image not found'),
        new OA\Response(response: 422, description: 'Validation failed')
    ]
)]
#[OA\Delete(
    path: '/api/product-images/{product_image}',
    operationId: 'deleteProductImage',
    tags: ['Product Images'],
    summary: 'Delete a product image',
    description: 'Deletes the image file from public storage and removes its database record. Requires the admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'product_image', in: 'path', required: true, description: 'Product image ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    responses: [
        new OA\Response(response: 200, description: 'Product image deleted', content: new OA\JsonContent(example: ['success' => true, 'message' => 'Product image deleted successfully'])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 404, description: 'Product image not found')
    ]
)]
#[OA\Get(
    path: '/api/cart',
    operationId: 'getCart',
    tags: ['Cart'],
    summary: 'Get the current user cart',
    description: 'Returns or initializes the authenticated user cart, including its items, products, and product images. Requires a Sanctum token and the customer or admin role.',
    security: [['sanctum' => []]],
    responses: [
        new OA\Response(response: 200, description: 'Cart returned or initialized', content: new OA\JsonContent(example: [
            'success' => true,
            'data' => ['id' => 1, 'user_id' => 1, 'items' => []],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The user must have the customer or admin role')
    ]
)]
#[OA\Post(
    path: '/api/cart',
    operationId: 'initializeCart',
    tags: ['Cart'],
    summary: 'Initialize the current user cart',
    description: 'Creates the authenticated user cart if needed, otherwise returns the existing cart with its items and products. Requires the customer or admin role.',
    security: [['sanctum' => []]],
    responses: [
        new OA\Response(response: 200, description: 'Cart is ready', content: new OA\JsonContent(example: [
            'success' => true,
            'message' => 'Cart is ready',
            'data' => ['id' => 1, 'user_id' => 1, 'items' => []],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The user must have the customer or admin role')
    ]
)]
#[OA\Get(
    path: '/api/cart-items',
    operationId: 'listCartItems',
    tags: ['Cart Items'],
    summary: 'List current user cart items',
    description: 'Returns the authenticated user cart items, newest first, including each product and its images. Requires the customer or admin role.',
    security: [['sanctum' => []]],
    responses: [
        new OA\Response(response: 200, description: 'Cart items returned', content: new OA\JsonContent(example: [
            'success' => true,
            'data' => [['id' => 1, 'cart_id' => 1, 'product_id' => 1, 'quantity' => 2, 'product' => ['id' => 1, 'name' => 'Canvas Backpack', 'images' => []]]],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The user must have the customer or admin role')
    ]
)]
#[OA\Post(
    path: '/api/cart-items',
    operationId: 'addCartItem',
    tags: ['Cart Items'],
    summary: 'Add a product to the cart',
    description: 'Adds the requested quantity to the user cart, accumulating with an existing cart item. The product must be active and total quantity cannot exceed stock. Requires the customer or admin role.',
    security: [['sanctum' => []]],
    requestBody: new OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            type: 'object',
            required: ['product_id', 'quantity'],
            properties: [
                new OA\Property(property: 'product_id', type: 'integer', example: 1),
                new OA\Property(property: 'quantity', type: 'integer', minimum: 1, example: 2),
            ],
            example: ['product_id' => 1, 'quantity' => 2]
        )
    ),
    responses: [
        new OA\Response(response: 201, description: 'Product added', content: new OA\JsonContent(example: [
            'success' => true,
            'message' => 'Product added to cart successfully',
            'data' => ['id' => 1, 'cart_id' => 1, 'product_id' => 1, 'quantity' => 2, 'product' => ['id' => 1, 'name' => 'Canvas Backpack']],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The user must have the customer or admin role'),
        new OA\Response(response: 404, description: 'Product not found'),
        new OA\Response(response: 422, description: 'Validation failed, product is inactive, or requested quantity exceeds stock')
    ]
)]
#[OA\Put(
    path: '/api/cart-items/{id}',
    operationId: 'updateCartItem',
    tags: ['Cart Items'],
    summary: 'Update a cart item quantity',
    description: 'Sets the cart item quantity. The item must belong to the authenticated user cart; the product must be active and have sufficient stock. Requires the customer or admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, description: 'Cart item ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    requestBody: new OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            type: 'object',
            required: ['quantity'],
            properties: [new OA\Property(property: 'quantity', type: 'integer', minimum: 1, example: 3)],
            example: ['quantity' => 3]
        )
    ),
    responses: [
        new OA\Response(response: 200, description: 'Cart item updated', content: new OA\JsonContent(example: [
            'success' => true,
            'message' => 'Cart item updated successfully',
            'data' => ['id' => 1, 'cart_id' => 1, 'product_id' => 1, 'quantity' => 3, 'product' => ['id' => 1, 'name' => 'Canvas Backpack']],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The user must have the customer or admin role'),
        new OA\Response(response: 404, description: 'Cart item not found'),
        new OA\Response(response: 422, description: 'Validation failed, product is inactive, or requested quantity exceeds stock')
    ]
)]
#[OA\Delete(
    path: '/api/cart-items/{id}',
    operationId: 'deleteCartItem',
    tags: ['Cart Items'],
    summary: 'Remove a cart item',
    description: 'Deletes an item from the authenticated user cart. Requires the customer or admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, description: 'Cart item ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    responses: [
        new OA\Response(response: 200, description: 'Cart item removed', content: new OA\JsonContent(example: ['success' => true, 'message' => 'Cart item removed successfully'])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The user must have the customer or admin role'),
        new OA\Response(response: 404, description: 'Cart item not found')
    ]
)]
#[OA\Get(
    path: '/api/orders',
    operationId: 'listOrders',
    tags: ['Orders'],
    summary: 'List current user orders',
    description: 'Returns only orders belonging to the authenticated user, newest first, with their order items. Requires the customer or admin role.',
    security: [['sanctum' => []]],
    responses: [
        new OA\Response(response: 200, description: 'Orders returned', content: new OA\JsonContent(example: [
            'success' => true,
            'data' => [[
                'id' => 1,
                'user_id' => 1,
                'order_number' => 'ORD-ABC123DEF456',
                'total_amount' => '99.98',
                'status' => 'pending',
                'shipping_address' => '123 Example Street',
                'items' => [['id' => 1, 'product_id' => 1, 'product_name' => 'Canvas Backpack', 'price' => '49.99', 'quantity' => 2, 'subtotal' => '99.98']],
            ]],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The user must have the customer or admin role')
    ]
)]
#[OA\Get(
    path: '/api/orders/{id}',
    operationId: 'showOrder',
    tags: ['Orders'],
    summary: 'Get an order',
    description: 'Returns an order belonging to the authenticated user, including its order items. Requires the customer or admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, description: 'Order ID belonging to the authenticated user', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    responses: [
        new OA\Response(response: 200, description: 'Order returned', content: new OA\JsonContent(example: [
            'success' => true,
            'data' => [
                'id' => 1,
                'user_id' => 1,
                'order_number' => 'ORD-ABC123DEF456',
                'total_amount' => '99.98',
                'status' => 'pending',
                'shipping_address' => '123 Example Street',
                'items' => [['id' => 1, 'product_id' => 1, 'product_name' => 'Canvas Backpack', 'price' => '49.99', 'quantity' => 2, 'subtotal' => '99.98']],
            ],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The user must have the customer or admin role'),
        new OA\Response(response: 404, description: 'Order not found for the authenticated user')
    ]
)]
#[OA\Post(
    path: '/api/orders',
    operationId: 'createOrder',
    tags: ['Orders'],
    summary: 'Create an order',
    description: 'Creates an order for the authenticated user, calculates totals from current product prices, and decreases stock. Items must have distinct product IDs; each product must be active and have sufficient stock. Requires the customer or admin role.',
    security: [['sanctum' => []]],
    requestBody: new OA\RequestBody(
        required: true,
        content: new OA\JsonContent(
            type: 'object',
            required: ['shipping_address', 'items'],
            properties: [
                new OA\Property(property: 'shipping_address', type: 'string', example: '123 Example Street'),
                new OA\Property(
                    property: 'items',
                    type: 'array',
                    minItems: 1,
                    items: new OA\Items(
                        type: 'object',
                        required: ['product_id', 'quantity'],
                        properties: [
                            new OA\Property(property: 'product_id', type: 'integer', example: 1),
                            new OA\Property(property: 'quantity', type: 'integer', minimum: 1, example: 2),
                        ]
                    )
                ),
            ],
            example: [
                'shipping_address' => '123 Example Street',
                'items' => [['product_id' => 1, 'quantity' => 2]],
            ]
        )
    ),
    responses: [
        new OA\Response(response: 201, description: 'Order created and stock decreased', content: new OA\JsonContent(example: [
            'success' => true,
            'message' => 'Order created successfully',
            'data' => [
                'id' => 1,
                'user_id' => 1,
                'order_number' => 'ORD-ABC123DEF456',
                'total_amount' => '99.98',
                'status' => 'pending',
                'shipping_address' => '123 Example Street',
                'items' => [['id' => 1, 'product_id' => 1, 'product_name' => 'Canvas Backpack', 'price' => '49.99', 'quantity' => 2, 'subtotal' => '99.98']],
            ],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The user must have the customer or admin role'),
        new OA\Response(response: 404, description: 'A requested product does not exist or is inactive'),
        new OA\Response(response: 422, description: 'Validation failed or product stock is insufficient')
    ]
)]
#[OA\Put(
    path: '/api/orders/{id}',
    operationId: 'updateOrder',
    tags: ['Orders'],
    summary: 'Update an order shipping address',
    description: 'The route requires the admin role. The controller updates only an order belonging to the authenticated user and only while its status is pending; the shipping_address field is optional.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, description: 'Order ID belonging to the authenticated user', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    requestBody: new OA\RequestBody(
        required: false,
        content: new OA\JsonContent(
            type: 'object',
            properties: [new OA\Property(property: 'shipping_address', type: 'string', example: '456 New Example Street')],
            example: ['shipping_address' => '456 New Example Street']
        )
    ),
    responses: [
        new OA\Response(response: 200, description: 'Order updated', content: new OA\JsonContent(example: [
            'success' => true,
            'message' => 'Order updated successfully',
            'data' => ['id' => 1, 'status' => 'pending', 'shipping_address' => '456 New Example Street', 'items' => []],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 404, description: 'Order not found for the authenticated user'),
        new OA\Response(response: 422, description: 'Validation failed or the order is not pending')
    ]
)]
#[OA\Delete(
    path: '/api/orders/{id}',
    operationId: 'cancelOrder',
    tags: ['Orders'],
    summary: 'Cancel an order',
    description: 'Cancels an order belonging to the authenticated user if it is pending and restores its item quantities to product stock. Requires the customer or admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, description: 'Order ID belonging to the authenticated user', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    responses: [
        new OA\Response(response: 200, description: 'Order cancelled and stock restored', content: new OA\JsonContent(example: ['success' => true, 'message' => 'Order cancelled successfully'])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The user must have the customer or admin role'),
        new OA\Response(response: 404, description: 'Order not found for the authenticated user'),
        new OA\Response(response: 422, description: 'Only pending orders can be cancelled')
    ]
)]
#[OA\Get(
    path: '/api/order-items',
    operationId: 'listOrderItems',
    tags: ['Order Items'],
    summary: 'List order items',
    description: 'Returns all order items, newest first, with their related order and product. Requires the admin role.',
    security: [['sanctum' => []]],
    responses: [
        new OA\Response(response: 200, description: 'Order items returned', content: new OA\JsonContent(example: [
            'success' => true,
            'data' => [['id' => 1, 'order_id' => 1, 'product_id' => 1, 'product_name' => 'Canvas Backpack', 'price' => '49.99', 'quantity' => 2, 'subtotal' => '99.98']],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator')
    ]
)]
#[OA\Get(
    path: '/api/order-items/{id}',
    operationId: 'showOrderItem',
    tags: ['Order Items'],
    summary: 'Get an order item',
    description: 'Returns one order item with its related order and product. Requires the admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, description: 'Order item ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    responses: [
        new OA\Response(response: 200, description: 'Order item returned', content: new OA\JsonContent(example: [
            'success' => true,
            'data' => ['id' => 1, 'order_id' => 1, 'product_id' => 1, 'product_name' => 'Canvas Backpack', 'price' => '49.99', 'quantity' => 2, 'subtotal' => '99.98'],
        ])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 404, description: 'Order item not found')
    ]
)]
#[OA\Delete(
    path: '/api/order-items/{id}',
    operationId: 'deleteOrderItem',
    tags: ['Order Items'],
    summary: 'Delete an order item',
    description: 'Deletes an order item by ID. Requires the admin role.',
    security: [['sanctum' => []]],
    parameters: [
        new OA\Parameter(name: 'id', in: 'path', required: true, description: 'Order item ID', schema: new OA\Schema(type: 'integer', minimum: 1), example: 1),
    ],
    responses: [
        new OA\Response(response: 200, description: 'Order item deleted', content: new OA\JsonContent(example: ['success' => true, 'message' => 'Order item deleted successfully'])),
        new OA\Response(response: 401, description: 'Unauthenticated'),
        new OA\Response(response: 403, description: 'The authenticated user is not an administrator'),
        new OA\Response(response: 404, description: 'Order item not found')
    ]
)]
class ApiEndpoints
{
}
