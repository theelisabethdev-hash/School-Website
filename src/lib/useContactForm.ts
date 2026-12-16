import { useState } from "react";
import { API_BASE } from "@/lib/api";
import { trackLead } from "@/lib/analytics";

export type ContactStatus = "idle" | "sending" | "sent" | "error";

export function useContactForm() {
  const [status, setStatus] = useState<ContactStatus>("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Request failed");
      trackLead("contact");
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return { status, handleSubmit };
}
