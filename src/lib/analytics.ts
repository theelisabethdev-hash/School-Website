import { sendGAEvent } from "@next/third-parties/google";

export type LeadForm = "form_upload" | "contact";

type EventName = "generate_lead" | "contact_click" | "payment_click" | "registration_submit";

// Spread so an event with no parameters pushes gtag("event", name), not a trailing undefined.
function sendEvent(name: EventName, ...params: Record<string, string>[]): void {
  sendGAEvent("event", name, ...params);
}

export function trackLead(form: LeadForm): void {
  sendEvent("generate_lead", { form });
}

export function trackContactClick(method: "phone" | "email"): void {
  sendEvent("contact_click", { method });
}

export function trackPaymentStep(): void {
  sendEvent("payment_click");
}

export function trackRegistrationSubmit(): void {
  sendEvent("registration_submit");
}
