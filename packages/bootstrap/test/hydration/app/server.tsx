import {HydrationScript, renderToString} from "@solidjs/web";
import {App} from "./App.jsx";

export const head = () => renderToString(() => <HydrationScript />);
export const body = () => renderToString(() => <App />);
