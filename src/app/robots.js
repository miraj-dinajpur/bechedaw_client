export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard/", "/payment-success", "/payment-cancel"] },
  };
}
