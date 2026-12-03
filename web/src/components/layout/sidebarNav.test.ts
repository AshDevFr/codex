import { describe, expect, it } from "vitest";
import { isNavActive, PRIMARY_NAV, settingsNavGroups } from "./sidebarNav";

const labels = (admin: boolean) =>
  settingsNavGroups(admin).flatMap((g) => g.items.map((i) => i.label));

describe("sidebar navigation data", () => {
  it("lists the primary destinations in order", () => {
    expect(PRIMARY_NAV.map((i) => i.label)).toEqual([
      "Home",
      "Want to Read",
      "Collections",
      "Read Lists",
      "Reading",
      "Recommendations",
      "Releases",
    ]);
  });

  it("gives a regular user only the account settings, unlabelled", () => {
    const groups = settingsNavGroups(false);
    expect(groups).toHaveLength(1);
    expect(groups[0].label).toBeUndefined();
    expect(labels(false)).toEqual([
      "Offline Downloads",
      "Integrations",
      "Appearance",
      "Profile",
    ]);
  });

  it("gives an admin the labelled groups, account last", () => {
    expect(settingsNavGroups(true).map((g) => g.label)).toEqual([
      "System",
      "Access",
      "Library Health",
      "Storage",
      "Data",
      "Account",
    ]);
    expect(labels(true)).toContain("Users");
    expect(labels(true)).toContain("Profile");
  });

  it("matches exact items only on their own path and the rest by prefix", () => {
    const home = PRIMARY_NAV[0];
    const collections = PRIMARY_NAV[2];
    expect(isNavActive(home, "/")).toBe(true);
    expect(isNavActive(home, "/collections")).toBe(false);
    expect(isNavActive(collections, "/collections/abc")).toBe(true);
  });
});
