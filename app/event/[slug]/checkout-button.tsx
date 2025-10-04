"use client";

import React from "react";

import { Button } from "@/components/ui/button";

type CheckoutButtonProps = {
  eventId: string;
  ticketTypeId: string;
  quantity?: number;
  successUrl?: string;
};

export function CheckoutButton({
  eventId,
  ticketTypeId,
  quantity = 1,
  successUrl,
}: CheckoutButtonProps) {
  const [isLoading, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);

  const handleCheckout = () => {
    startTransition(async () => {
      setError(null);
      try {
        const response = await fetch("/api/checkout", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ eventId, ticketTypeId, quantity, successUrl }),
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          throw new Error(payload.error ?? "Unable to create checkout session");
        }

        const payload = await response.json();
        if (payload?.url) {
          window.location.href = payload.url;
        }
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Unexpected error");
      }
    });
  };

  return (
    <div className="space-y-2">
      <Button size="lg" className="w-full" disabled={isLoading} onClick={handleCheckout}>
        {isLoading ? "Redirecting..." : "Buy on Stripe"}
      </Button>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
