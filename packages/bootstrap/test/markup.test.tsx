import {createSignal, flush, For} from "solid-js";
import type {JSX} from "@solidjs/web";
import {describe, expect, test} from "vitest";
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  ButtonGroup,
  ButtonToolbar,
  Card,
  CardGroup,
  Col,
  Container,
  Feedback,
  Figure,
  Form,
  Image,
  InputGroup,
  ListGroup,
  Nav,
  Pagination,
  Placeholder,
  ProgressBar,
  Ratio,
  Row,
  Spinner,
  Stack,
  Table,
  ThemeProvider,
} from "../src/index.js";
import {$, render} from "./utils.js";

const sorted = (classes: string) => classes.split(" ").filter(Boolean).sort().join(" ");

/** Name, element, and the expected `tag class class` of the first element, in any order. */
const cases: [string, () => JSX.Element, string][] = [
  ["Container", () => <Container class="mine" />, "div container mine"],
  ["Container fluid", () => <Container fluid />, "div container-fluid"],
  ["Container fluid breakpoint", () => <Container fluid="sm" />, "div container-sm"],
  ["Container as", () => <Container as="section" />, "section container"],
  ["Row", () => <Row class="mine" />, "div row mine"],
  ["Row columns", () => <Row xs={4} md={{cols: 8}} />, "div row row-cols-4 row-cols-md-8"],
  [
    "Row auto",
    () => <Row xs="auto" md={{cols: "auto"}} />,
    "div row row-cols-auto row-cols-md-auto",
  ],
  ["Row as", () => <Row as="section" />, "section row"],
  ["Col", () => <Col />, "div col"],
  ["Col true", () => <Col xs />, "div col"],
  ["Col span true", () => <Col xs={{span: true}} />, "div col"],
  ["Col sizes", () => <Col xs={4} md={8} lg={{span: 12}} />, "div col-4 col-md-8 col-lg-12"],
  [
    "Col offset and order",
    () => <Col xs={{span: 4, offset: 1}} md={{span: 8, order: 1}} lg={{order: "last"}} />,
    "div col-4 offset-1 col-md-8 order-md-1 order-lg-last",
  ],
  ["Col span null", () => <Col xs="6" md={{span: null, order: 1}} />, "div col-6 order-md-1"],
  ["Col span false", () => <Col xs="6" md={{span: false, order: 1}} />, "div col-6 order-md-1"],
  ["Col auto", () => <Col md="auto" lg={{span: "auto"}} />, "div col-md-auto col-lg-auto"],
  ["Stack", () => <Stack />, "div vstack"],
  ["Stack horizontal", () => <Stack direction="horizontal" gap={2} />, "div hstack gap-2"],
  ["Stack gap 0", () => <Stack gap={0} />, "div vstack gap-0"],
  ["Stack responsive", () => <Stack gap={{xs: 1, md: 2}} />, "div vstack gap-1 gap-md-2"],
  ["Badge", () => <Badge />, "span badge text-bg-primary"],
  ["Badge options", () => <Badge as="a" bg="danger" pill />, "a badge rounded-pill text-bg-danger"],
  ["Badge without bg", () => <Badge bg="" />, "span badge"],
  ["Card", () => <Card bg="primary" border="danger" />, "div card text-bg-primary border-danger"],
  ["Card as", () => <Card as="section" />, "section card"],
  ["Card.Body", () => <Card.Body />, "div card-body"],
  ["Card.Title", () => <Card.Title />, "div card-title h5"],
  ["Card.Subtitle", () => <Card.Subtitle />, "div card-subtitle h6"],
  ["Card.Text", () => <Card.Text />, "p card-text"],
  ["Card.Link", () => <Card.Link href="#" />, "a card-link"],
  ["Card.Header", () => <Card.Header as="h5" />, "h5 card-header"],
  ["Card.Footer", () => <Card.Footer />, "div card-footer"],
  ["Card.ImgOverlay", () => <Card.ImgOverlay />, "div card-img-overlay"],
  ["Card.Img", () => <Card.Img />, "img card-img"],
  ["Card.Img top", () => <Card.Img variant="top" />, "img card-img-top"],
  ["Card.Img as", () => <Card.Img as="figure" />, "figure card-img"],
  ["CardGroup", () => <CardGroup />, "div card-group"],
  ["ButtonGroup", () => <ButtonGroup size="lg" />, "div btn-group btn-group-lg"],
  ["ButtonGroup vertical", () => <ButtonGroup vertical />, "div btn-group-vertical"],
  ["ButtonToolbar", () => <ButtonToolbar />, "div btn-toolbar"],
  ["Image", () => <Image class="mine" />, "img mine"],
  [
    "Image options",
    () => <Image fluid rounded roundedCircle thumbnail />,
    "img img-fluid rounded rounded-circle img-thumbnail",
  ],
  ["Figure", () => <Figure />, "figure figure"],
  ["Figure.Image", () => <Figure.Image rounded />, "img figure-img img-fluid rounded"],
  ["Figure.Image not fluid", () => <Figure.Image fluid={false} />, "img figure-img"],
  ["Figure.Caption", () => <Figure.Caption />, "figcaption figure-caption"],
  ["Pagination", () => <Pagination size="sm" />, "ul pagination pagination-sm"],
  ["Placeholder", () => <Placeholder />, "span placeholder"],
  [
    "Placeholder options",
    () => <Placeholder as="p" size="lg" bg="primary" xs={6} />,
    "p placeholder placeholder-lg bg-primary col-6",
  ],
  ["Placeholder animation", () => <Placeholder animation="glow" />, "span placeholder-glow"],
  [
    "Placeholder.Button",
    () => <Placeholder.Button variant="danger" size="lg" xs={4} />,
    "button placeholder placeholder-lg col-4 btn btn-danger",
  ],
  ["Spinner", () => <Spinner />, "div spinner-border"],
  [
    "Spinner options",
    () => <Spinner as="span" animation="grow" size="sm" variant="primary" />,
    "span spinner-grow spinner-grow-sm text-primary",
  ],
  ["Table", () => <Table />, "table table"],
  [
    "Table options",
    () => <Table striped bordered borderless hover size="sm" variant="dark" />,
    "table table table-striped table-bordered table-borderless table-hover table-sm table-dark",
  ],
  ["Table striped columns", () => <Table striped="columns" />, "table table table-striped-columns"],
  ["Table responsive", () => <Table responsive />, "div table-responsive"],
  ["Table responsive breakpoint", () => <Table responsive="sm" />, "div table-responsive-sm"],
  ["Ratio", () => <Ratio class="mine" />, "div ratio ratio-1x1 mine"],
  ["Ratio number", () => <Ratio aspectRatio={50} />, "div ratio"],
  ["Alert.Heading", () => <Alert.Heading />, "div alert-heading h4"],
  ["Alert.Heading as", () => <Alert.Heading as="h1" />, "h1 alert-heading h4"],
  ["Alert.Link", () => <Alert.Link href="/x" />, "a alert-link"],
  ["ListGroup", () => <ListGroup variant="flush" />, "div list-group list-group-flush"],
  [
    "ListGroup horizontal",
    () => <ListGroup as="ul" horizontal numbered />,
    "ul list-group list-group-horizontal list-group-numbered",
  ],
  [
    "ListGroup horizontal breakpoint",
    () => <ListGroup horizontal="custom" />,
    "div list-group list-group-horizontal-custom",
  ],
  [
    "ListGroup.Item",
    () => <ListGroup.Item variant="success" active />,
    "div list-group-item list-group-item-success active",
  ],
  ["Form", () => <Form validated class="mine" />, "form was-validated mine"],
  ["Form as", () => <Form as="fieldset" />, "fieldset"],
  ["Form.Group", () => <Form.Group class="mine" />, "div mine"],
  ["Form.Floating", () => <Form.Floating />, "div form-floating"],
  ["Form.Text", () => <Form.Text muted />, "small form-text text-muted"],
  ["Form.Label", () => <Form.Label visuallyHidden />, "label form-label visually-hidden"],
  ["Form.Label as", () => <Form.Label as="legend" />, "legend form-label"],
  ["Form.Label column", () => <Form.Label column />, "label form-label col-form-label col"],
  [
    "Form.Label column size",
    () => <Form.Label column="sm" sm={4} />,
    "label form-label col-form-label col-form-label-sm col-sm-4",
  ],
  ["Form.Control", () => <Form.Control size="lg" />, "input form-control form-control-lg"],
  ["Form.Control as", () => <Form.Control as="textarea" />, "textarea form-control"],
  [
    "Form.Control plaintext",
    () => <Form.Control plaintext size="sm" />,
    "input form-control-plaintext form-control-sm",
  ],
  [
    "Form.Control color",
    () => <Form.Control type="color" />,
    "input form-control form-control-color",
  ],
  ["Form.Control valid", () => <Form.Control isValid />, "input form-control is-valid"],
  ["Form.Control invalid", () => <Form.Control isInvalid />, "input form-control is-invalid"],
  [
    "Form.Select",
    () => <Form.Select size="lg" isValid isInvalid />,
    "select form-select form-select-lg is-valid is-invalid",
  ],
  ["Form.Range", () => <Form.Range class="mine" />, "input form-range mine"],
  ["Form.Check without label", () => <Form.Check />, "div"],
  ["Form.Check", () => <Form.Check label="x" class="mine" />, "div form-check mine"],
  ["Form.Check empty label", () => <Form.Check label="" />, "div form-check"],
  ["Form.Check inline", () => <Form.Check label="x" inline />, "div form-check form-check-inline"],
  [
    "Form.Check reverse",
    () => <Form.Check label="x" reverse />,
    "div form-check form-check-reverse",
  ],
  ["Form.Switch", () => <Form.Switch label="x" />, "div form-check form-switch"],
  ["Form.Check.Input", () => <Form.Check.Input isInvalid />, "input form-check-input is-invalid"],
  ["Feedback", () => <Feedback />, "div valid-feedback"],
  ["Feedback tooltip", () => <Feedback type="invalid" tooltip />, "div invalid-tooltip"],
  [
    "InputGroup",
    () => <InputGroup size="sm" hasValidation />,
    "div input-group input-group-sm has-validation",
  ],
  ["InputGroup.Text", () => <InputGroup.Text />, "span input-group-text"],
];

test.each(cases)("%s", (_, ui, expected) => {
  const {host} = render(ui);
  const element = host.firstElementChild!;
  const [tag, ...classes] = expected.split(" ");
  expect(element.localName).toBe(tag);
  expect(sorted(element.className)).toBe(sorted(classes.join(" ")));
});

test("props that choose classes are not rendered as attributes", () => {
  for (const [name, ui] of cases) {
    const {host, unmount} = render(ui);
    const names = host.firstElementChild!.getAttributeNames();
    const allowed = ["class", "style", "role", "type", "href", "id", "disabled", "tabindex"];
    expect(
      names.filter((attribute) => !allowed.includes(attribute)),
      name,
    ).toEqual([]);
    unmount();
  }
});

test("classes, attributes, refs and children stay reactive", () => {
  const [size, setSize] = createSignal<4 | 8>(4);
  let node: HTMLElement | undefined;
  render(() => (
    <Col id="c" title={`t${size()}`} sm={size()} ref={(element) => (node = element)}>
      <Badge>{size()}</Badge>
    </Col>
  ));
  setSize(8);
  flush();
  expect(node).toBe($("#c"));
  expect(node!.className).toBe("col-sm-8");
  expect(node!.title).toBe("t8");
  expect(node!.textContent).toBe("8");
});

test("custom breakpoints and prefixes from ThemeProvider", () => {
  render(() => (
    <ThemeProvider breakpoints={["xs", "xxs"]} minBreakpoint="xxs" prefixes={{col: "c", card: "k"}}>
      <Col id="col" {...{xxs: 3, xs: 2}} />
      <Row id="row" {...{xxs: 3, xs: 2}} />
      <Card id="card" />
      <Card.Body id="body" bsPrefix="local" />
    </ThemeProvider>
  ));
  expect(sorted($("#col").className)).toBe("c-3 c-xs-2");
  expect(sorted($("#row").className)).toBe("row row-cols-3 row-cols-xs-2");
  expect($("#card").className).toBe("k");
  expect($("#body").className).toBe("local");
});

test("roles, which can be replaced", () => {
  render(() => (
    <>
      <ButtonGroup id="a" />
      <ButtonToolbar id="b" role="menubar" />
      <Spinner id="c" role="status" />
    </>
  ));
  expect(["#a", "#b", "#c"].map((id) => $(id).getAttribute("role"))).toEqual([
    "group",
    "menubar",
    "status",
  ]);
});

describe("Card", () => {
  test("body wraps the content", () => {
    render(() => (
      <Card id="c" body>
        text
      </Card>
    ));
    expect($("#c").innerHTML).toBe('<div class="card-body">text</div>');
  });
  test("a Nav in the header fits itself to it", () => {
    render(() => (
      <Card.Header>
        <Nav id="tabs" variant="tabs" />
        <Nav id="plain" />
      </Card.Header>
    ));
    expect($("#tabs").className).toBe("nav nav-tabs card-header-tabs");
    expect($("#plain").className).toBe("nav");
  });
});

describe("Breadcrumb", () => {
  test("a labelled nav around a list", () => {
    render(() => (
      <Breadcrumb id="b" class="mine" listProps={{class: "list", id: "list"}}>
        <li>x</li>
      </Breadcrumb>
    ));
    expect($("#b").localName).toBe("nav");
    expect($("#b").className).toBe("mine");
    expect($("#b").getAttribute("aria-label")).toBe("breadcrumb");
    expect($("#list").className).toBe("breadcrumb list");
    expect($("#list").innerHTML).toBe("<li>x</li>");
  });
  test("items are links, except the active one", () => {
    render(() => (
      <>
        <Breadcrumb.Item id="a" href="/x" title="t" target="_blank" linkProps={{rel: "help"}}>
          x
        </Breadcrumb.Item>
        <Breadcrumb.Item id="b" active href="/y">
          y
        </Breadcrumb.Item>
        <Breadcrumb.Item id="c" linkAs={Button} linkProps={{type: "submit"}} />
      </>
    ));
    const link = $("#a").firstElementChild!;
    expect($("#a").getAttributeNames().sort()).toEqual(["class", "id"]);
    expect(["href", "title", "target", "rel"].map((name) => link.getAttribute(name))).toEqual([
      "/x",
      "t",
      "_blank",
      "help",
    ]);
    expect(link.hasAttribute("role")).toBe(false);
    expect($("#b").innerHTML).toBe("y");
    expect($("#b").className).toBe("breadcrumb-item active");
    expect($("#b").getAttribute("aria-current")).toBe("page");
    expect($("#c button").getAttribute("type")).toBe("submit");
  });
});

describe("Pagination", () => {
  test("buttons for first, previous, more, next and last", () => {
    render(() => (
      <Pagination id="p">
        <Pagination.First />
        <Pagination.Prev />
        <Pagination.Ellipsis disabled />
        <Pagination.Next>custom</Pagination.Next>
        <Pagination.Last />
      </Pagination>
    ));
    expect([...$("#p").children].map((item) => item.textContent)).toEqual([
      "«First",
      "‹Previous",
      "…More",
      "customNext",
      "»Last",
    ]);
    expect($("#p span[aria-hidden]").textContent).toBe("«");
  });
  test("active and disabled items are not links", () => {
    const clicks: string[] = [];
    let ref: HTMLLIElement | undefined;
    render(() => (
      <Pagination>
        <Pagination.Item class="one" ref={(node) => (ref = node)} active href="/1">
          {1}
        </Pagination.Item>
        <Pagination.Item class="two" disabled href="/2" onClick={() => clicks.push("two")}>
          {2}
        </Pagination.Item>
        <Pagination.Item
          class="three"
          linkClass="l"
          linkStyle={{color: "red"}}
          onClick={() => clicks.push("three")}
        >
          {3}
        </Pagination.Item>
      </Pagination>
    ));
    expect(ref).toBe($(".one"));
    expect($(".one").innerHTML).toBe(
      '<span class="page-link">1<span class="visually-hidden">(current)</span></span>',
    );
    expect($(".two").className).toBe("two page-item disabled");
    $(".two").querySelector<HTMLElement>(".page-link")!.click();
    const link = $(".three .page-link");
    expect(link.localName).toBe("a");
    expect(link.getAttribute("role")).toBe("button");
    expect(link.className).toBe("page-link l");
    expect(link.style.color).toBe("red");
    link.click();
    expect(clicks).toEqual(["three"]);
  });
  test("an item can become active", () => {
    const [page, setPage] = createSignal(1);
    render(() => (
      <Pagination id="p">
        <For each={[1, 2]}>
          {(number) => (
            <Pagination.Item active={number === page()} onClick={() => setPage(number)}>
              {number}
            </Pagination.Item>
          )}
        </For>
      </Pagination>
    ));
    $("#p a").click();
    flush();
    expect($("#p .active").textContent).toBe("2(current)");
    expect($("#p a").textContent).toBe("1");
  });
});

describe("ProgressBar", () => {
  test("a labelled bar", () => {
    render(() => (
      <ProgressBar
        id="p"
        class="mine"
        style={{"min-width": "10px"}}
        min={1}
        max={11}
        now={6}
        variant="success"
        animated
        label={<b>half</b>}
      />
    ));
    const bar = $("#p").firstElementChild as HTMLElement;
    expect($("#p").className).toBe("mine progress");
    expect($("#p").style.minWidth).toBe("10px");
    expect($("#p").style.width).toBe("");
    expect(
      ["role", "aria-valuenow", "aria-valuemin", "aria-valuemax"].map((name) =>
        $("#p").getAttribute(name),
      ),
    ).toEqual(["progressbar", "6", "1", "11"]);
    expect(sorted(bar.className)).toBe(
      "bg-success progress-bar progress-bar-animated progress-bar-striped",
    );
    expect(bar.style.width).toBe("50%");
    expect(bar.innerHTML).toBe("<b>half</b>");
  });
  test("a margin class does not squash the bar", () => {
    render(() => <ProgressBar id="p" class="mb-3" now={50} />);
    expect($("#p").firstElementChild!.getBoundingClientRect().height).toBe(16);
  });
  test("defaults, a hidden label and changes", () => {
    const [now, setNow] = createSignal<number>();
    render(() => <ProgressBar id="p" now={now()} striped visuallyHidden label="label" />);
    const bar = $("#p").firstElementChild as HTMLElement;
    expect(bar.style.width).toBe("0%");
    expect(sorted(bar.className)).toBe("progress-bar progress-bar-striped");
    expect(bar.innerHTML).toBe('<span class="visually-hidden">label</span>');
    setNow(33.33333);
    flush();
    expect(bar.style.width).toBe("33.333%");
  });
  test("stacked bars", () => {
    const text = "min-width: 10px";
    render(() => (
      <ProgressBar id="p">
        <ProgressBar now={50} class="one" />
        <ProgressBar now={30} style={text} />
      </ProgressBar>
    ));
    expect($("#p").className).toBe("progress-stacked");
    expect($("#p").hasAttribute("role")).toBe(false);
    const [one, two] = $("#p").children as unknown as HTMLElement[];
    expect(one!.style.width).toBe("50%");
    expect(one!.classList).toContain("one");
    expect((one!.firstElementChild as HTMLElement).style.width).toBe("");
    expect([two!.style.width, two!.style.minWidth]).toEqual(["30%", "10px"]);
    // Bootstrap's CSS makes the inner bar fill the outer one.
    expect(one!.firstElementChild!.getBoundingClientRect().width).toBeCloseTo(
      one!.getBoundingClientRect().width,
      0,
    );
  });
});

test("Ratio takes percentages, fractions and a style", () => {
  const ratio = (value: number, style?: JSX.CSSProperties | string) => {
    const {host, unmount} = render(() => <Ratio aspectRatio={value} style={style} />);
    const element = host.firstElementChild as HTMLElement;
    const result = [
      element.style.getPropertyValue("--bs-aspect-ratio").trim(),
      element.style.color,
    ];
    unmount();
    return result;
  };
  expect(ratio(50, {color: "red"})).toEqual(["50%", "red"]);
  const text = "color: red";
  expect(ratio(1 / 2, text)).toEqual(["50%", "red"]);
  expect(ratio(-1)).toEqual(["100%", ""]);
  expect(ratio(200)).toEqual(["200%", ""]);
});

test("Table puts other props on the table, inside a responsive wrapper", () => {
  render(() => (
    <Table responsive id="t">
      <tbody>
        <tr>
          <td>x</td>
        </tr>
      </tbody>
    </Table>
  ));
  expect($(".table-responsive > table#t td").textContent).toBe("x");
});

test("Placeholder.Button cannot be used", () => {
  render(() => <Placeholder.Button id="b" />);
  expect($("#b").matches(":disabled")).toBe(true);
  expect($("#b").tabIndex).toBe(-1);
  expect($("#b").textContent).toBe("");
});
