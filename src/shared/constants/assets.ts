/** Every static asset and image placeholder used by the UI lives here. */
export const ASSETS = {
  logo: "/images/logo.jpg",
  logoMark: "/images/favicon.png",
  favicon: "/images/favicon.png",
  ogImage: "/images/og-image.png",
  aboutHero: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1200&q=80&auto=format&fit=crop",
  aboutTeam: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1200&q=80&auto=format&fit=crop",
  heroImages: [
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900&q=80",
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900&q=80",
    "https://images.unsplash.com/photo-1542838132-92c53300491e?w=900&q=80",
  ],
  listingFallback: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=900&q=80",
  vendorFallback: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=900&q=80",
} as const;

export const REMOTE_IMAGE_HOSTS = ["res.cloudinary.com", "images.unsplash.com"] as const;
