import "bootstrap/dist/css/bootstrap.css";
import {render} from "@solidjs/web";
import {App} from "./App.jsx";

render(() => <App />, document.querySelector("#root")!);
