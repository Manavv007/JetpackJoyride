type Settings = { muteAudio?: boolean };
type Game = {
  gameplayStart(): void;
  gameplayStop(): void;
  settings?: Settings;
  addSettingsChangeListener?: (listener: (settings: Settings) => void) => void;
};
type SDK = {
  data?: Pick<Storage, "getItem" | "setItem">;
  init(): Promise<void>;
  game: Game;
};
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
    async connect(sdk: SDK, initialized = false) {
      try {
        if (!initialized) await sdk.init();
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
const portal = !!(
  typeof document !== "undefined" &&
  document.querySelector('meta[name="loom-portal"]')
);
let ready: SDK | undefined;
export async function boot() {
  if (!portal) return;
  const sdk = await new Promise<SDK | undefined>((resolve) => {
    const script = document.createElement("script");
    script.src = "https://sdk.crazygames.com/crazygames-sdk-v3.js";
    const timeout = setTimeout(() => resolve(undefined), 6500);
    const finish = (sdk?: SDK) => {
      clearTimeout(timeout);
      resolve(sdk);
    };
    script.onerror = () => finish();
    script.onload = async () => {
      try {
        const sdk = window.CrazyGames?.SDK;
        if (sdk) await sdk.init();
        finish(sdk);
      } catch {
        finish();
      }
    };
    document.head.append(script);
  });
  ready = sdk;
}
export function storage() {
  if (!portal) return localStorage;
  if (!ready?.data) throw Error("Platform storage unavailable");
  return ready.data;
}
export function connectPortal(adapter: ReturnType<typeof platform>) {
  if (ready) void adapter.connect(ready, true);
}
