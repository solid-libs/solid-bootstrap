import {createRouter, intentPreload} from "@solidjs/router";
import {lazy, type Component} from "solid-js";
import {pages} from "./pages.js";
import {DocPage} from "./site/DocPage.jsx";
import {Home, NotFound} from "./site/Home.jsx";

const contents = import.meta.glob<{default: Component<{components: object}>}>("./pages/**/*.mdx");

export const Router = createRouter({
  base: import.meta.env.BASE_URL,
  explicitLinks: true,
  preloadLinks: intentPreload(),
  routes: [
    {path: "/", component: Home},
    ...pages.map((page) => ({
      path: `/${page.path}`,
      component: lazy(async () => {
        const {default: content} = await contents[`./pages/${page.path}.mdx`]!();
        return {default: () => <DocPage page={page} content={content} />};
      }),
    })),
    {path: "*404", component: NotFound},
  ],
});
