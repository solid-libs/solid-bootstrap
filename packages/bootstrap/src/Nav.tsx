import {omit, useContext} from "solid-js";
import {dynamic, type ValidComponent} from "@solidjs/web";
import {CardHeaderContext} from "./CardHeaderContext.js";
import {createBsComponent} from "./internal/createBsComponent.jsx";
import {createNav, NAV_SELECTION_KEYS, type NavSelectionProps} from "./internal/createNav.js";
import {NavContext, SelectableContext} from "./NavContext.js";
import {NavLink} from "./NavLink.jsx";
import {useBootstrapPrefix} from "./ThemeProvider.jsx";
import type {BsProps, LiteralUnion, PolymorphicProps} from "./types.js";

export interface NavOwnProps extends BsProps, NavSelectionProps {
  variant?: LiteralUnion<"tabs" | "pills" | "underline">;
  /** Fill the available width. */
  fill?: boolean;
  /** Fill the available width with equal items. */
  justify?: boolean;
}

export type NavProps<T extends ValidComponent = "div"> = PolymorphicProps<T, NavOwnProps>;

function NavRoot<T extends ValidComponent = "div">(props: NavProps<T>) {
  const own = props as NavProps<ValidComponent>;
  const prefix = useBootstrapPrefix(() => own.bsPrefix, "nav");
  const cardHeader = useContext(CardHeaderContext);
  const Tag = dynamic<ValidComponent>(() => own.as ?? "div");
  const nav = createNav(own);
  const rest = omit(
    own,
    "as",
    "bsPrefix",
    "class",
    "variant",
    "fill",
    "justify",
    ...NAV_SELECTION_KEYS,
  );

  return (
    <SelectableContext value={nav.select}>
      <NavContext value={nav.context}>
        <Tag
          {...rest}
          role={nav.role()}
          onKeyDown={nav.onKeyDown}
          class={[
            own.class,
            prefix(),
            own.variant && [
              `${prefix()}-${own.variant}`,
              cardHeader && `${cardHeader()}-${own.variant}`,
            ],
            {[`${prefix()}-fill`]: !!own.fill, [`${prefix()}-justified`]: !!own.justify},
          ]}
        />
      </NavContext>
    </SelectableContext>
  );
}

export const NavItem = createBsComponent("nav-item");

export const Nav = Object.assign(NavRoot, {Item: NavItem, Link: NavLink});
