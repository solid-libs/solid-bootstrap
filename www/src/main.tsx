import "bootstrap/dist/css/bootstrap.css";
import "./site/site.css";
import {render} from "@solidjs/web";
import {Loading} from "solid-js";
import {Router} from "./router.jsx";
import {Layout} from "./site/Layout.jsx";

render(
  () => (
    <Router>
      {(props) => (
        <Layout>
          <Loading>{props.children}</Loading>
        </Layout>
      )}
    </Router>
  ),
  document.querySelector("#root")!,
);
