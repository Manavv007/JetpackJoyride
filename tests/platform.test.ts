import { expect, test } from "vitest";
import { platform } from "../src/platform";
test("late SDK, mute changes, pause and resume", async () => {
  const events: string[] = [];
  let listener: ((v: { muteAudio?: boolean }) => void) | undefined;
  const adapter = platform((m) => events.push(m ? "mute" : "unmute"));
  const pending = adapter.connect({
    init: async () => {},
    game: {
      settings: { muteAudio: true },
      addSettingsChangeListener: (l) => (listener = l),
      gameplayStart() {
        events.push("start");
      },
      gameplayStop() {
        events.push("stop");
      },
    },
  });
  adapter.active(true);
  adapter.active(false);
  await pending;
  adapter.active(true);
  adapter.active(true);
  listener?.({ muteAudio: false });
  adapter.active(false);
  adapter.active(false);
  adapter.active(true);
  expect(events).toEqual(["mute", "start", "unmute", "stop", "start"]);
});
test("unavailable SDK leaves the room playable", async () => {
  const adapter = platform(() => {});
  adapter.active(true);
  await adapter.connect({
    init: async () => {
      throw Error("offline");
    },
    game: {
      gameplayStart() {
        throw Error();
      },
      gameplayStop() {
        throw Error();
      },
    },
  });
  adapter.active(false);
});
