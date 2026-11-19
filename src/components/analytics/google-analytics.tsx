"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]+$/i;
const PRIVATE_PATH = /^\/(?:account|admin|api|forgot-password|payment|reset-password|vendor)(?:\/|$)/;

declare global {
  interface Window {
    dataLayer: unknown[][];
    gtag: (...args: unknown[]) => void;
  }
}

function PageView({ measurementId }: { measurementId: string }) {
  const pathname = usePathname();
  const previousPage = useRef("");

  useEffect(() => {
    if (!window.gtag || !pathname || PRIVATE_PATH.test(pathname) || previousPage.current === pathname) return;
    previousPage.current = pathname;
    window.gtag("event", "page_view", {
      page_title: document.title,
      page_location: `${window.location.origin}${pathname}`,
      page_path: pathname,
      send_to: measurementId,
    });
  }, [measurementId, pathname]);

  return null;
}

export function GoogleAnalytics() {
  const [measurementId, setMeasurementId] = useState("");

  useEffect(() => {
    let active = true;

    async function loadMeasurementId() {
      try {
        const response = await fetch("/api/analytics/config", { cache: "no-store" });
        if (!response.ok) throw new Error(`Analytics configuration request failed (${response.status}).`);

        const config: unknown = await response.json();
        if (
          typeof config !== "object" ||
          config === null ||
          !("measurementId" in config) ||
          typeof config.measurementId !== "string" ||
          !MEASUREMENT_ID_PATTERN.test(config.measurementId)
        ) {
          throw new Error("Analytics configuration response is invalid.");
        }

        if (active) {
          window.dataLayer = window.dataLayer || [];
          window.gtag = (...args: unknown[]) => {
            window.dataLayer.push(args);
          };
          window.gtag("js", new Date());
          window.gtag("config", config.measurementId, { send_page_view: false });

          const script = document.createElement("script");
          script.async = true;
          script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(config.measurementId)}`;
          script.dataset.googleAnalytics = config.measurementId;
          document.head.append(script);
          setMeasurementId(config.measurementId);
        }
      } catch (error) {
        console.warn("Google Analytics could not load its runtime configuration.", error);
      }
    }

    void loadMeasurementId();
    return () => {
      active = false;
    };
  }, []);

  if (!measurementId) return null;

  return (
    <Suspense fallback={null}>
      <PageView measurementId={measurementId} />
    </Suspense>
  );
}
