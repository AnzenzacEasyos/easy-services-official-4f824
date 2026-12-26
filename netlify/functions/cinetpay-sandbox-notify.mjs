// Test-only callback. Never trusts an incoming webhook or delivers a product.
// The private status endpoint independently reads the provider's status.
export default async req => new Response(null, {
  status: req.method === 'POST' ? 204 : 405,
  headers: {'cache-control':'no-store','x-content-type-options':'nosniff'}
});
