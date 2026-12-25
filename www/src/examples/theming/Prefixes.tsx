import {Badge, ThemeProvider} from "solid-bootstrap";

export default function Prefixes() {
  return (
    <ThemeProvider prefixes={{badge: "my-badge"}}>
      <Badge>This has the class my-badge</Badge> <Badge bsPrefix="badge">This has badge</Badge>
    </ThemeProvider>
  );
}
