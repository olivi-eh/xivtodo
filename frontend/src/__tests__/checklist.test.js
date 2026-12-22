import { describe, it, expect } from "vitest";
import db from "@/assets/db.json";
import { injectWeeklyChecklist, injectDailyChecklist } from "@/utilities/checklist";

describe("checklist injection", () => {
  it("populates all default weekly items when payload is empty", () => {
    const result = injectWeeklyChecklist([]);
    expect(result).toHaveLength(db.weeklyChecklist.length);
    for (const item of result) {
      expect(item).toMatchObject({ custom: false, checked: false, hidden: false });
    }
  });

  it("preserves checked/hidden state and custom weekly items while removing stale defaults", () => {
    const firstDefault = db.weeklyChecklist[0].NameEN;
    const payload = [
      { name: firstDefault, custom: false, checked: true, hidden: true },
      { name: "My Custom Weekly", custom: true, checked: true, hidden: false },
      { name: "Removed Default Item", custom: false, checked: false, hidden: false },
    ];

    const result = injectWeeklyChecklist(payload);
    expect(result.find((i) => i.name === firstDefault)).toMatchObject({ checked: true, hidden: true });
    expect(result.find((i) => i.name === "My Custom Weekly")).toMatchObject({ custom: true, checked: true });
    expect(result.find((i) => i.name === "Removed Default Item")).toBeUndefined();
    expect(result).toHaveLength(db.weeklyChecklist.length + 1);
  });

  it("populates all default daily items and preserves custom items", () => {
    const firstDefault = db.dailyChecklist[0].NameEN;
    const payload = [
      { name: firstDefault, custom: false, checked: true, hidden: false },
      { name: "My Custom Daily", custom: true, checked: false, hidden: false },
    ];

    const result = injectDailyChecklist(payload);
    expect(result.find((i) => i.name === firstDefault)).toMatchObject({ checked: true });
    expect(result.find((i) => i.name === "My Custom Daily")).toMatchObject({ custom: true });
    expect(result).toHaveLength(db.dailyChecklist.length + 1);
  });
});
