import { describe, it, expect } from "vitest";
import db from "@/assets/db.json";
import { injectCharacterData } from "@/utilities/character";

const makeCharacter = (achievements = [], classJobs = []) => ({
  lodestoneData: {
    Character: {
      ID: 12345,
      Name: "Test WoL",
      ClassJobs: classJobs,
    },
    Achievements: achievements,
  },
});

describe("injectCharacterData", () => {
  it("sets PlayingSince from achievement #789 and maps ClassJobs by initials", () => {
    const character = makeCharacter(
      [{ ID: 789, Date: 1600000000 }],
      [
        { UnlockedState: { ID: 19 }, Level: 100 }, // pld
        { UnlockedState: { ID: 24 }, Level: 90 }, // whm
      ],
    );

    injectCharacterData(character);

    expect(character.lodestoneData.PlayingSince).toBe(1600000000);
    expect(character.lodestoneData.Jobs.pld).toEqual({ UnlockedState: { ID: 19 }, Level: 100 });
    expect(character.lodestoneData.Jobs.whm).toEqual({ UnlockedState: { ID: 24 }, Level: 90 });
  });

  it("marks encounters as unknown (-1) when achievements are private or empty", () => {
    const character = makeCharacter([]);
    injectCharacterData(character);

    const verifiedValues = Object.values(character.encountersVerified);
    expect(verifiedValues.length).toBeGreaterThan(0);
    expect(verifiedValues.every((v) => v === -1)).toBe(true);
  });

  it("marks an encounter as cleared (1) when its achievement ID is present", () => {
    const encounterWithID = Object.values(db)
      .flat()
      .find((entry) => entry?.UUID && entry?.ID);
    expect(encounterWithID).toBeDefined();

    const character = makeCharacter([{ ID: encounterWithID.ID, Date: 1700000000 }]);
    injectCharacterData(character);

    expect(character.encountersVerified[encounterWithID.UUID]).toBe(1);
  });
});
