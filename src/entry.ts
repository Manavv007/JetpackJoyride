import { boot } from "./platform";
const loading = document.createElement("div");
loading.textContent = "Opening wash bay…";
loading.style.cssText =
  "position:fixed;inset:0;display:grid;place-items:center;background:#10282b;color:white;z-index:10";
document.body.append(loading);
boot()
  .then(() => import("./main"))
  .then(() => loading.remove())
  .catch(() => {
    loading.textContent =
      "Could not open the wash bay. Check WebGL and reload.";
  });
