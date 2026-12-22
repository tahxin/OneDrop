"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

import { LinkButton } from "@/components/ui/link-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiFetchRaw } from "@/lib/api";
import type { ApiEnvelope, Fund } from "@/lib/types";

interface PaymentResultProps {
  outcome: "success" | "fail";
}

export function PaymentResult({ outcome }: PaymentResultProps) {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tran_id") ?? "";
  const valId = searchParams.get("val_id") ?? "";
  const sessionId = searchParams.get("session_id") ?? "";
  const startedRef = useRef(false);
  const [state, setState] = useState<"checking" | "confirmed" | "failed">(
    outcome === "fail" ? "failed" : "checking",
  );
  const [message, setMessage] = useState(
    outcome === "fail"
      ? "The payment was canceled or could not be completed."
      : "Checking your payment with the gateway...",
  );

  useEffect(() => {
    if (outcome !== "success") return;
    if (!tranId) {
      setState("failed");
      setMessage("No transaction reference was returned by the payment gateway.");
      return;
    }
    if (startedRef.current) return;
    startedRef.current = true;

    async function validate() {
      try {
        const response = await apiFetchRaw<ApiEnvelope<Fund>>("/api/funds/validate", {
          method: "POST",
          body: JSON.stringify({
            tran_id: tranId,
            val_id: valId || undefined,
            session_id: sessionId || undefined,
          }),
          auth: false,
        });
        if (response.success) {
          setState("confirmed");
          setMessage(response.message ?? "Payment confirmed");
        } else {
          setState("failed");
          setMessage(response.message ?? "Payment could not be verified.");
        }
      } catch (error) {
        setState("failed");
        setMessage(error instanceof Error ? error.message : "Payment validation failed.");
      }
    }
    void validate();
  }, [outcome, tranId, valId, sessionId]);

  const confirmed = state === "confirmed";
  const Icon = confirmed ? CheckCircle2 : state === "failed" ? XCircle : Loader2;

  return (
    <main className="container-page flex flex-1 items-center justify-center py-14">
      <Card className="w-full max-w-lg text-center">
        <CardHeader className="space-y-4">
          <Icon
            className={`mx-auto size-14 ${confirmed ? "text-emerald-600" : state === "failed" ? "text-destructive" : "animate-spin text-primary"}`}
          />
          <CardTitle className="text-2xl">
            {confirmed
              ? "Thank you for your support!"
              : state === "failed"
                ? "Payment not completed"
                : "Confirming payment"}
          </CardTitle>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {tranId ? (
            <p className="break-all rounded-lg bg-muted p-3 text-xs text-muted-foreground">
              Transaction: {tranId}
            </p>
          ) : null}
          <div className="flex flex-wrap justify-center gap-2">
            <LinkButton href="/funds">Back to funding</LinkButton>
            <LinkButton variant="outline" href="/dashboard">
              Go to dashboard
            </LinkButton>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
