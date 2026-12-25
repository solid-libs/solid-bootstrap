import {createSignal, For, onSettled, Show, type Component} from "solid-js";
import type {JSX} from "@solidjs/web";
import {Table} from "solid-bootstrap";
import type {Page} from "../pages.js";
import {Api} from "./Api.jsx";
import {Example} from "./Example.jsx";
import {url} from "./url.js";

type Content = Component<{components: Record<string, unknown>}>;

const components = {
  Api,
  Example,
  // The router handles links that have `link`, so the examples' own links are left alone.
  a: (props: {href: string; children: JSX.Element}) => (
    <Show
      when={props.href.startsWith("/") && !props.href.startsWith("/v1/")}
      fallback={
        <a href={props.href.startsWith("/") ? url(props.href) : props.href}>{props.children}</a>
      }
    >
      <a link href={url(props.href)}>
        {props.children}
      </a>
    </Show>
  ),
  table: (props: {children: JSX.Element}) => <Table responsive>{props.children}</Table>,
};

export function DocPage(props: {page: Page; content: Content}) {
  const [headings, setHeadings] = createSignal<{id: string; text: string}[]>([]);
  let article!: HTMLElement;
  onSettled(() => {
    document.title = `${props.page.title} – Solid-Bootstrap`;
    const found = [...article.querySelectorAll<HTMLElement>("h2[id]")];
    setHeadings(found.map((heading) => ({id: heading.id, text: heading.textContent})));
    // The browser looked for the address's heading before the page had loaded.
    document
      .getElementById(decodeURIComponent(location.hash.slice(1)))
      ?.scrollIntoView({behavior: "instant"});
  });
  return (
    <div class="d-xl-flex gap-5">
      <article ref={(node) => (article = node)} class="site-article">
        <h1>{props.page.title}</h1>
        <p class="lead">{props.page.description}</p>
        <props.content components={components} />
      </article>
      <nav class="site-toc d-none d-xl-block small" aria-label="On this page">
        <strong class="d-block mb-2">On this page</strong>
        <For each={headings()}>
          {(heading) => (
            <a class="d-block link-body-emphasis py-1" href={`#${heading.id}`}>
              {heading.text}
            </a>
          )}
        </For>
      </nav>
    </div>
  );
}
