import type { MetadataRoute } from "next";
import { BRAND } from "@/shared/constants/branding";
import { THEME } from "@/shared/constants/theme";
import { ASSETS } from "@/shared/constants/assets";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND.name,
    short_name: BRAND.name,
    description: BRAND.description,
    start_url: "/",
    display: "standalone",
    background_color: THEME.colors.cream,
    theme_color: THEME.colors.brand[600],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: ASSETS.favicon, sizes: "1376x1376", type: "image/png" },
    ],
  };
}
