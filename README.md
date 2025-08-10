# Screenshots

## Product Search Interface

![OpenSearch Product Interface](./docs/assets/opensearch-product.png)

## Search API Response

![Search API Response](./docs/assets/search-api.png)

## Note

- Install Rest Client extension vscode to run these curls command easier.

- Curl commands

```
# Seed product
curl -X POST http://localhost:3000/products/seed

# Create a new product
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Laptop",
    "description": "High performance laptop",
    "price": 999.99,
    "category": "Electronics"
  }'

# Get all products
curl -X GET http://localhost:3000/products

# Get a specific product by ID
curl -X GET http://localhost:3000/products/123e4567-e89b-12d3-a456-426614174000

# Update a product
curl -X PATCH http://localhost:3000/products/123e4567-e89b-12d3-a456-426614174000 \
  -H "Content-Type: application/json" \
  -d '{
    "price": 899.99,
    "description": "High performance laptop with SSD"
  }'

# Delete a product
curl -X DELETE http://localhost:3000/products/9714177b-d12d-4b16-baf8-cb01e4796fc6


# Delete all
curl -X DELETE http://localhost:3000/products


# Search
curl "http://localhost:3000/search?q=laptop"
curl "http://localhost:3000/search?q=history+book"
curl "http://localhost:3000/search?q=cozy+hoodie"

```
