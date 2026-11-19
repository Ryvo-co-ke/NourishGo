"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ConfirmationModal } from "./confirmation-modal";

export function ConfirmationLink({
  href,
  title,
  message,
  confirmLabel,
  children,
  className,
}: {
  href: string;
  title: string;
  message: string;
  confirmLabel: string;
  children: ReactNode;
  className: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Link href={href} onClick={(event) => {
        event.preventDefault();
        setOpen(true);
      }} className={className}>
        {children}
      </Link>
      <ConfirmationModal
        open={open}
        title={title}
        confirmLabel={confirmLabel}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          router.push(href);
        }}
      >
        {message}
      </ConfirmationModal>
    </>
  );
}
