import { sendGAEvent } from "@next/third-parties/google";

export type LeadForm = "registration" | "form_upload" | "contact";

type EventName = "generate_lead" | "contact_click";

function sendEvent(name: EventName, params: Record<string, string>): void {
  sendGAEvent("event", name, params);
}

export function trackLead(form: LeadForm): void {
  sendEvent("generate_lead", { form });
}

export function trackContactClick(method: "phone" | "email"): void {
  sendEvent("contact_click", { method });
}
