import { describe, expect, it } from "vitest";
import { canRegisterServiceWorker } from "@/lib/pwa-registration";

const published = {
  prod: true,
  hostname: "goodcause-funding-hub.lovable.app",
  iframe: false,
  swDisabled: false,
};

describe("service worker registration guard", () => {
  it("allows the published site", () => {
    expect(canRegisterServiceWorker(published)).toBe(true);
  });

  it("allows a published custom domain", () => {
    expect(canRegisterServiceWorker({ ...published, hostname: "give.example.org" })).toBe(true);
  });

  it.each([
    "id-preview--e6255900-10fa-43ff-9d7e-de966a80f6c3.lovable.app",
    "preview-2--e6255900-10fa-43ff-9d7e-de966a80f6c3.lovable.app",
    "project--e6255900-10fa-43ff-9d7e-de966a80f6c3-dev.lovable.app",
    "example.lovableproject.com",
    "example.lovableproject-dev.com",
    "example.beta.lovable.dev",
  ])("refuses preview and editor host %s", (hostname) => {
    expect(canRegisterServiceWorker({ ...published, hostname })).toBe(false);
  });

  it("refuses development, iframes and the kill switch", () => {
    expect(canRegisterServiceWorker({ ...published, prod: false })).toBe(false);
    expect(canRegisterServiceWorker({ ...published, iframe: true })).toBe(false);
    expect(canRegisterServiceWorker({ ...published, swDisabled: true })).toBe(false);
  });
});
