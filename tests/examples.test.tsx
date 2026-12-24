import type { ComponentType } from "react";
import { MemoryRouter } from "react-router";
import { expect, test } from "vitest";
import { groups } from "../site/registry";
import { RouterLink } from "../site/demo/router-link";
import { renderCui } from "./render";

const modules = import.meta.glob<{ default: ComponentType }>("../site/examples/*/*.tsx", {
  eager: true,
});

test.each(Object.entries(modules))("%s renders", (_, { default: Example }) => {
  const { container } = renderCui(
    <MemoryRouter>
      <Example />
    </MemoryRouter>,
    { linkComponent: RouterLink },
  );
  expect(container).not.toBeEmptyDOMElement();
});

test("every example is on a page of the site", () => {
  const listed = groups.flatMap((group) =>
    group.examples.map((example) => `../site/examples/${group.id}/${example.file}.tsx`),
  );
  expect(listed.sort()).toEqual(Object.keys(modules).sort());
});
