export function GET() {
  return Response.json({
    name: "Elhai Enterprise API",
    endpoints: {
      health: "GET /api/health",
      products: "GET /api/products?category=&q=&ids=",
      enquiries: "POST /api/enquiries (multipart/form-data)",
      orders: "POST /api/orders (application/json)",
      newsletter: "POST /api/newsletter",
      paystackCallback: "GET /api/payments/paystack/callback",
      paystackWebhook: "POST /api/payments/paystack/webhook",
    },
  });
}
