import { describe, it, expect, beforeEach } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { useAppStore } from "@/store/app";

const char = (id, name) => ({
  lodestoneData: { Character: { ID: id, Name: name } },
});

describe("useAppStore", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("adds new characters, updates existing ones in place, and selects newly added character", () => {
    const store = useAppStore();
    store.setUserData({ discordUser: { id: "1", username: "wol", discriminator: 0 }, characters: [] });

    store.addCharacter(char(100, "First"));
    store.addCharacter(char(200, "Second"));
    expect(store.characters).toHaveLength(2);
    expect(store.activeCharacterID).toBe(1);

    // Updating an existing character replaces it without duplicating
    store.addCharacter(char(100, "First Updated"));
    expect(store.characters).toHaveLength(2);
    expect(store.characters[0].lodestoneData.Character.Name).toBe("First Updated");
  });

  it("keeps the same character active when removing an earlier character and resets when removing active", () => {
    const store = useAppStore();
    store.setUserData({
      discordUser: { id: "1", username: "wol", discriminator: 0 },
      characters: [char(1, "A"), char(2, "B"), char(3, "C")],
    });

    store.changeActiveCharacter(2); // "C"
    store.removeCharacter(0); // removes "A"; "C" shifts from index 2 to 1
    expect(store.activeCharacterID).toBe(1);
    expect(store.activeCharacter.lodestoneData.Character.Name).toBe("C");

    store.removeCharacter(1); // removes active "C"; resets to 0
    expect(store.activeCharacterID).toBe(0);
    expect(store.activeCharacter.lodestoneData.Character.Name).toBe("B");
  });

  it("clamps out-of-range activeCharacterID to 0", () => {
    const store = useAppStore();
    store.setUserData({
      discordUser: { id: "1", username: "wol", discriminator: 0 },
      characters: [char(1, "A")],
    });
    store.activeCharacterID = 5;

    store.clampActiveCharacter();
    expect(store.activeCharacterID).toBe(0);
  });

  it("formats discordUsername with and without legacy discriminator", () => {
    const store = useAppStore();
    store.setUserData({ discordUser: { username: "alice", discriminator: 0 } });
    expect(store.discordUsername).toBe("alice");

    store.setUserData({ discordUser: { username: "bob", discriminator: "1234" } });
    expect(store.discordUsername).toBe("bob#1234");
  });
});
