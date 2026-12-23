import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  extractAttributionFromUrl,
  trackCallClick,
  trackLeadConversion,
  trackZaloClick,
} from "./tracking";

describe("Google Ads tracking & attribution", () => {
  beforeEach(() => {
    vi.stubGlobal("window", {
      dataLayer: [],
      gtag: vi.fn(),
    });
  });

  it("extracts UTM parameters, gclid, landing page, and referrer cleanly", () => {
    const result = extractAttributionFromUrl(
      "?utm_source=google&utm_medium=cpc&utm_campaign=hanoi_caugiay&utm_term=thue+van+phong+duy+tan&gclid=Cj0KCQiA123",
      "/cho-thue-van-phong-cau-giay",
      "https://www.google.com/"
    );

    expect(result).toEqual({
      utmSource: "google",
      utmMedium: "cpc",
      utmCampaign: "hanoi_caugiay",
      utmTerm: "thue van phong duy tan",
      utmContent: "",
      gclid: "Cj0KCQiA123",
      landingPage: "/cho-thue-van-phong-cau-giay",
      sourceReferrer: "https://www.google.com/",
    });
  });

  it("fires generate_lead and Google Ads conversion when configured", () => {
    trackLeadConversion(
      {
        referenceCode: "VO-123456-88",
        officeId: "voffice-viet-a-duy-tan",
        officeName: "V-Office Việt Á — Tầng 6",
        formLocation: "inline_home",
      },
      {
        googleAdsId: "AW-123456789",
        googleAdsLeadLabel: "AbCdEfGhIj",
      }
    );

    expect(window.dataLayer?.some((item) => item.event === "generate_lead")).toBe(true);
    expect(window.gtag).toHaveBeenCalledWith(
      "event",
      "generate_lead",
      expect.objectContaining({
        transaction_id: "VO-123456-88",
        form_location: "inline_home",
      })
    );
    expect(window.gtag).toHaveBeenCalledWith(
      "event",
      "conversion",
      expect.objectContaining({
        send_to: "AW-123456789/AbCdEfGhIj",
        transaction_id: "VO-123456-88",
      })
    );
  });

  it("fires click_call and click_zalo events with location", () => {
    trackCallClick("mobile_sticky_bar");
    trackZaloClick("floating_dock");

    expect(window.gtag).toHaveBeenCalledWith(
      "event",
      "click_call",
      expect.objectContaining({ phone_number: "0896928111", location: "mobile_sticky_bar" })
    );
    expect(window.gtag).toHaveBeenCalledWith(
      "event",
      "click_zalo",
      expect.objectContaining({ contact_method: "zalo", location: "floating_dock" })
    );
  });
});
