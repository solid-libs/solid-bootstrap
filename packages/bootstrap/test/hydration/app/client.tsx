import "bootstrap/dist/css/bootstrap.css";
import {hydrate} from "@solidjs/web";
import {App} from "./App.jsx";

// Hydration must adopt the server's elements, not replace them.
const before = [...document.querySelectorAll("#app *")];
hydrate(() => <App />, document.querySelector("#app")!);
setTimeout(() => {
  Object.assign(window, {
    hydrated: true,
    replaced: before.filter((node) => !node.isConnected).map((node) => node.outerHTML),
  });
}, 100);
