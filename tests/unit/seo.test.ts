import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import { robotsTag, schoolData } from "@/lib/seo";
import { cleanAddress, statisticsId } from "@/lib/statistics";

afterEach(() => vi.unstubAllEnvs());

describe("search engines", () => {
  it("are kept out unless the live server allows them", () => {
    for (const value of ["", "yes", "true", "Allow"]) {
      vi.stubEnv("SEARCH_ENGINES", value);
      expect(robotsTag(), value).toEqual({ index: false, follow: false });
      expect(robots().sitemap).toBeUndefined();
    }
  });
  it("are let in and given the list of pages at launch", () => {
    vi.stubEnv("SEARCH_ENGINES", "allow");
    expect(robotsTag()).toEqual({ index: true, follow: true });
    expect(robots().sitemap).toBe("https://extramilepreschool.in/sitemap.xml");
  });
  it("get the school's real details, and no rating", () => {
    const data = schoolData({ tel: "tel:+919032918223", email: "a@example.com", street: "1 Road, opposite Lake,", area: "Nallagandla, Hyderabad 500019", map: "https://maps.app.goo.gl/x" });
    expect(data).toMatchObject({ "@type": "Preschool", telephone: "+919032918223", address: { streetAddress: "1 Road, opposite Lake, Nallagandla", postalCode: "500019" } });
    expect(JSON.stringify(data)).not.toMatch(/rating|review/i);
  });
});

describe("statistics", () => {
  it("only accept a Google Analytics or Tag Manager ID", () => {
    expect(statisticsId("G-ABC1234567")).toBe("G-ABC1234567");
    expect(statisticsId("GTM-ABC1234")).toBe("GTM-ABC1234");
    for (const bad of ["", "UA-12345-1", "g-abc12345", "G-ABC1234567\"><script>", "https://example.com"]) expect(statisticsId(bad), bad).toBeNull();
  });
  it("drop everything from the address except where the visit came from", () => {
    expect(cleanAddress("https://x.in/admissions?program=DAYCARE&utm_source=google&phone=9000000001&gclid=abc#enquire")).toBe("https://x.in/admissions?utm_source=google&gclid=abc");
    expect(cleanAddress("https://x.in/about")).toBe("https://x.in/about");
  });
});
