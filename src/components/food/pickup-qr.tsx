"use client";

import { QRCodeSVG } from "qrcode.react";
import { THEME } from "@/shared/constants/theme";

export function PickupQr({ code }: { code: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl bg-white p-3 ring-1 ring-stone-200">
      <QRCodeSVG value={code} size={112} fgColor={THEME.colors.brand[800]} level="M" />
      <span className="font-mono text-lg font-extrabold tracking-[0.3em] text-brand-800">{code}</span>
    </div>
  );
}
