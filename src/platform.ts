type Settings = { muteAudio?: boolean };
type Game = {
  gameplayStart(): void;
  gameplayStop(): void;
  settings?: Settings;
  addSettingsChangeListener?: (listener: (settings: Settings) => void) => void;
};
type SDK = { init(): Promise<void>; game: Game };
declare global {
  interface Window {
    CrazyGames?: { SDK: SDK };
  }
}

// The room is interactive on the first rendered frame. Reconcile the current
// state after asynchronous SDK initialization, never replay stale events.
export function platform(mute: (value: boolean) => void) {
  let game: Game | undefined,
    wanted = false,
    sent = false;
  function sync() {
    if (!game || wanted === sent) return;
    sent = wanted;
    try {
      if (sent) game.gameplayStart();
      else game.gameplayStop();
    } catch {
      game = undefined;
    }
  }
  return {
    active(value: boolean) {
      wanted = value;
      sync();
    },
    async connect(sdk: SDK) {
      try {
        await sdk.init();
        game = sdk.game;
        sync();
        const update = (s: Settings) => mute(!!s.muteAudio);
        if (game?.settings) update(game.settings);
        game?.addSettingsChangeListener?.(update);
      } catch {
        /* A blocked service must not block the wash. */
      }
    },
  };
}
export function connectPortal(adapter: ReturnType<typeof platform>) {
  if (!document.querySelector('meta[name="loom-portal"]')) return;
  const script = document.createElement("script");
  script.src = "https://sdk.crazygames.com/crazygames-sdk-v3.js";
  script.onload = () => {
    if (window.CrazyGames) void adapter.connect(window.CrazyGames.SDK);
  };
  document.head.append(script);
}
