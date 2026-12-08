import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    unoptimized: true,
  },
  async redirects() {
    const map: Array<[string, string]> = [
      ["/vietnam-group-departures", "/packages/vietnam-group-departures"],
      ["/dubai-group-departures", "/packages/dubai-group-departures"],
      ["/thailand-escape-krabi-phuket", "/packages/thailand-escape-krabi-phuket"],
      ["/vietnam-5-nights-6-days", "/packages/vietnam-5-nights-6-days"],
      ["/sri-lanka-package", "/packages/sri-lanka-kandy-colombo"],
      ["/thailand-package", "/packages/thailand-phuket-krabi-5n-6d"],
      ["/london-packages", "/packages/london-harry-potter-tour-5n-6d"],
      ["/thailand-pattaya-bangkok", "/packages/thailand-pattaya-bangkok"],
      ["/thailand-phuket-premium-escape-4-nights-5-days", "/packages/thailand-phuket-premium-escape"],
      ["/thailand-getaway-krabi-phuket-5-nights-6-days", "/packages/thailand-phuket-krabi-5n-6d"],
      ["/thailand-getaway-krabi-phuket-5-nights-6-days-2", "/packages/thailand-phuket-krabi-5n-6d"],
      ["/thailand-package-thailand-phuket-krabi-5-nights-6-days", "/packages/thailand-phuket-krabi-5n-6d"],
      ["/france-netherlands-switzerland-italy", "/packages/france-netherlands-switzerland-italy"],
      ["/iceland-premium-tour-package-6-nights-7-days", "/packages/iceland-premium-tour-package"],
      ["/vietnam-premium-escape-da-nang-hanoi", "/packages/dubai-5-nights-6-days"],
      ["/vietnam-premium-escape-6-nights-7-days", "/packages/vietnam-premium-escape-6n-7d"],
      ["/vietnam-premium-escape-8-nights-9-days", "/packages/vietnam-premium-escape-8n-9d"],
      ["/vietnam-premium-escape-phu-quoc-da-nang", "/packages/vietnam-premium-escape-phu-quoc-da-nang"],
      ["/vietnam-premium-luxury-package", "/packages/vietnam-premium-luxury-package"],
      ["/vietnam-itenary-7-nights-8-days", "/packages/vietnam-7-nights-8-days"],
      ["/dubai-packages", "/destinations/dubai"],
      ["/singapore", "/destinations/singapore"],
      ["/malaysia", "/destinations/malaysia"],
      ["/maldives", "/destinations/maldives"],
      ["/our-services", "/services"],
      ["/book-now", "/plan-my-trip"],
      ["/privacy-policy-2", "/privacy-policy"],
    ];

    return map.map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
  },
};

export default nextConfig;
