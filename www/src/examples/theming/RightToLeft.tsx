import {Dropdown, DropdownButton, ThemeProvider} from "solid-bootstrap";

export default function RightToLeft() {
  return (
    <div dir="rtl">
      <ThemeProvider dir="rtl">
        <DropdownButton title="قائمة">
          <Dropdown.Item>واحد</Dropdown.Item>
          <Dropdown.Item>اثنان</Dropdown.Item>
        </DropdownButton>
      </ThemeProvider>
    </div>
  );
}
