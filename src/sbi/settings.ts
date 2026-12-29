import { Saved } from "../bank/lang";

/** Choices about looking and listening, kept on the device. */
export interface Settings {
  /** How fast the view turns: 1 is the calm normal speed. */
  look: number;
  /** Announcements over the loudspeakers of the branch. */
  calls: boolean;
}

const ok = (v: unknown): v is Settings => {
  const s = v as Settings | null;
  return !!s && typeof s.look === "number" && s.look >= 0.3 && s.look <= 2.5 && typeof s.calls === "boolean";
};

export const settingsStore = new Saved<Settings>("sbi-settings", { look: 1, calls: false }, ok);

// R161: announcements now default OFF (they live in the slim Sound /
// Announcements / Eva Assist bar above Practice banking). One-time
// switch-off for the value saved under the old default; the visitor's
// next choice is then kept exactly as made.
try {
  if (!localStorage.getItem("sbi-calls-off161")) {
    const s = settingsStore.get();
    if (s.calls) settingsStore.set({ ...s, calls: false });
    localStorage.setItem("sbi-calls-off161", "1");
  }
} catch {
  /* storage blocked: the new default above still applies */
}
