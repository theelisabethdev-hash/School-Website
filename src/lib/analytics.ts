export type LeadForm = "registration" | "form_upload" | "contact";

export type AnalyticsEvent =
  | { name: "generate_lead"; params: { form: LeadForm } }
  // link_target: the phone number, or an email's local part (before the @).
  // Not named `value`: GA4 reserves that for an event's monetary value.
  | { name: "contact_click"; params: { method: "phone" | "email"; link_target: string } };

declare global {
  interface Window {
    gtag?: (command: "event", name: string, params: object) => void;
  }
}

export function track({ name, params }: AnalyticsEvent): void {
  // Missing when GA is off, the script is blocked, or on the server.
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}
