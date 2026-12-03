<?php

namespace App\OpenApi;

use OpenApi\Attributes as OA;

#[OA\Info(
    title: 'E-commerce Management API',
    version: '1.0.0',
    description: 'REST API documentation for E-commerce Management System'
)]

#[OA\Server(
    url: 'http://127.0.0.1:8000',
    description: 'Local Development Server'
)]

#[OA\SecurityScheme(
    securityScheme: 'sanctum',
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'Personal Access Token',
    description: 'Laravel Sanctum API token. Enter the token without the "Bearer " prefix.'
)]

#[OA\Tag(name: 'Authentication', description: 'Register, login, and manage the current session')]
#[OA\Tag(name: 'Products', description: 'Browse products and administer the product catalog')]
#[OA\Tag(name: 'Categories', description: 'Browse and administer product categories')]
#[OA\Tag(name: 'Product Images', description: 'Upload and administer product images')]
#[OA\Tag(name: 'Cart', description: 'Access and initialize the authenticated user cart')]
#[OA\Tag(name: 'Cart Items', description: 'Manage items in the authenticated user cart')]
#[OA\Tag(name: 'Orders', description: 'Create and manage the authenticated user orders')]
#[OA\Tag(name: 'Order Items', description: 'Read and administer order items')]
class OpenApiSpec
{
}