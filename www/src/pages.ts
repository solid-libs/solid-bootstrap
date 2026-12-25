export interface Page {
  /** The address, and the file in `src/pages`. */
  path: string;
  title: string;
  description: string;
}

const section = (folder: string, entries: Record<string, [title: string, description: string]>) =>
  Object.entries(entries).map(([name, [title, description]]): Page => ({
    path: `${folder}/${name}`,
    title,
    description,
  }));

export const sections: {title: string; pages: Page[]}[] = [
  {
    title: "Getting started",
    pages: section("getting-started", {
      introduction: ["Introduction", "Install Solid-Bootstrap and show your first component."],
      theming: ["Theming", "Colours, dark mode, class names, breakpoints and right-to-left text."],
      "server-rendering": ["Server rendering", "What to know when a server renders your pages."],
      migrating: ["Moving from version 1", "What changed between version 1 and version 2."],
      "react-bootstrap": [
        "Coming from React-Bootstrap",
        "Where the components behave differently from the React ones.",
      ],
    }),
  },
  {
    title: "Layout",
    pages: section("layout", {
      grid: ["Grid", "Containers, rows and columns, from phones to wide screens."],
      stack: ["Stacks", "Put items in a row or a column with even gaps."],
    }),
  },
  {
    title: "Forms",
    pages: section("forms", {
      overview: ["Forms", "Labels, controls and help text that belong together."],
      "form-control": ["Form control", "Text fields, text areas, files and colours."],
      select: ["Select", "The browser's own select, in Bootstrap's style."],
      "checks-radios": ["Checks and radios", "Checkboxes, radio buttons and switches."],
      range: ["Range", "A slider for choosing a number."],
      "input-group": ["Input group", "Text, buttons or menus attached to a field."],
      "floating-labels": ["Floating labels", "Labels that sit inside their field."],
      layout: ["Form layout", "Arrange fields with the grid."],
      validation: ["Validation", "Show what is right and wrong with a form."],
    }),
  },
  {
    title: "Components",
    pages: section("components", {
      accordion: ["Accordion", "Sections that open one at a time, or all together."],
      alerts: ["Alerts", "Messages that stand out, and can be dismissed."],
      badge: ["Badges", "Small counts and labels."],
      breadcrumb: ["Breadcrumbs", "Where the current page is in the site."],
      buttons: ["Buttons", "Buttons, links that look like them, and toggle buttons."],
      "button-group": ["Button groups", "Buttons joined in a row or a column."],
      cards: ["Cards", "A bordered box with a header, a body, images and links."],
      carousel: ["Carousel", "A slideshow of images or any other content."],
      "close-button": ["Close button", "The cross that closes things."],
      dropdowns: ["Dropdowns", "Menus that open from a button."],
      figures: ["Figures", "An image with a caption."],
      images: ["Images", "Images that fit their parent, with shapes."],
      "list-group": ["List groups", "Lists of text, links or actions."],
      modal: ["Modals", "Dialogs on top of the page."],
      navbar: ["Navbars", "The header of a site, which collapses on small screens."],
      navs: ["Navs", "Lists of links, as tabs, pills or plain text."],
      offcanvas: ["Offcanvas", "A panel that slides in from an edge of the screen."],
      overlays: ["Overlays", "Tooltips, popovers and other floating content."],
      pagination: ["Pagination", "Links to a series of pages."],
      placeholder: ["Placeholders", "Grey shapes to show while content loads."],
      progress: ["Progress bars", "How far something has got."],
      spinners: ["Spinners", "Something is happening."],
      table: ["Tables", "Tables with stripes, borders and scrolling."],
      tabs: ["Tabs", "Panes of content, one visible at a time."],
      toasts: ["Toasts", "Short notices that can disappear by themselves."],
    }),
  },
  {
    title: "Utilities",
    pages: section("utilities", {
      ratio: ["Ratio", "Keep the shape of videos and other embeds."],
      transitions: ["Transitions", "Fade and collapse your own elements."],
    }),
  },
];

export const pages = sections.flatMap((section) => section.pages);
