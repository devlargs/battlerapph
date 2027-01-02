// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { formatShortDate } from "@battlerapph/utils";
import AppShell from "./AppShell";
import About from "./About";
import Contact from "./Contact";
import LegalPage from "./LegalPage";
import { PRIVACY_POLICY, TERMS } from "#/constants/legal";
import { ABOUT_TITLE } from "#/constants/text-pages";

vi.mock("#/components/Navigation", () => ({ default: () => null }));
vi.mock("#/components/auth/AuthOverlay", () => ({ default: () => null }));
vi.mock("#/hooks/useAppAuth", () => ({
  useAppAuth: () => ({ navUser: null, handleLogout: () => {} }),
}));
vi.mock("#/hooks/use-hide-results", () => ({
  useHideResultsAccountSync: () => {},
}));
vi.mock("#/services/recaptcha", () => ({
  preloadRecaptcha: () => {},
  getRecaptchaToken: async () => "token",
}));

afterEach(cleanup);

function renderAt(path: string) {
  window.scrollTo = () => {};
  const root = createRootRoute({ component: AppShell });
  const home = createRoute({
    getParentRoute: () => root,
    path: "/",
    component: () => <p>home page</p>,
  });
  const privacy = createRoute({
    getParentRoute: () => root,
    path: "/privacy",
    component: () => <LegalPage document={PRIVACY_POLICY} />,
  });
  const terms = createRoute({
    getParentRoute: () => root,
    path: "/terms",
    component: () => <LegalPage document={TERMS} />,
  });
  const about = createRoute({
    getParentRoute: () => root,
    path: "/about",
    component: About,
  });
  const contact = createRoute({
    getParentRoute: () => root,
    path: "/contact",
    component: Contact,
  });
  const router = createRouter({
    routeTree: root.addChildren([home, privacy, terms, about, contact]),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  render(<RouterProvider router={router} />);
  return router;
}

describe("footer", () => {
  it("lists Leagues right below Venues", async () => {
    renderAt("/");
    await screen.findByText("home page");

    const browse = within(screen.getByRole("navigation", { name: "Browse" }));
    const links = browse.getAllByRole("link");
    expect(links.slice(-2).map((link) => link.textContent)).toEqual([
      "Venues",
      "Leagues",
    ]);
    expect(links.at(-1)?.getAttribute("href")).toBe("/leagues");
  });

  it("links Privacy to the privacy page", async () => {
    const router = renderAt("/");
    await screen.findByText("home page");

    const link = screen.getByRole("link", { name: "Privacy" });
    expect(link.getAttribute("href")).toBe("/privacy");
    fireEvent.click(link);

    expect(
      await screen.findByRole("heading", { level: 1, name: "Privacy policy" }),
    ).toBeTruthy();
    expect(router.state.location.pathname).toBe("/privacy");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("links Terms to the terms page", async () => {
    renderAt("/");
    await screen.findByText("home page");

    fireEvent.click(screen.getByRole("link", { name: "Terms" }));

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "Terms & conditions",
      }),
    ).toBeTruthy();
  });

  it("links Contact to the page with the contact form instead of an email", async () => {
    const router = renderAt("/");
    await screen.findByText("home page");

    fireEvent.click(screen.getByRole("link", { name: "Contact" }));

    expect(
      await screen.findByRole("form", { name: "Contact form" }),
    ).toBeTruthy();
    expect(router.state.location.pathname).toBe("/contact");
    expect(document.body.textContent).not.toContain("dev@battlerapph.com");
  });

  it("links About to the about page, which links the terms and the contact page", async () => {
    renderAt("/");
    await screen.findByText("home page");

    fireEvent.click(screen.getByRole("link", { name: "About" }));

    expect(
      await screen.findByRole("heading", { level: 1, name: ABOUT_TITLE }),
    ).toBeTruthy();
    const article = within(screen.getByRole("article"));
    expect(
      article.getByRole("link", { name: "terms" }).getAttribute("href"),
    ).toBe("/terms");
    expect(
      article
        .getByRole("link", { name: "send the admins a message" })
        .getAttribute("href"),
    ).toBe("/contact");
  });
});

describe("legal pages", () => {
  it.each([
    ["/privacy", PRIVACY_POLICY.lastUpdated],
    ["/terms", TERMS.lastUpdated],
  ])("shows when %s was last updated", async (path, day) => {
    const text = formatShortDate(day);
    renderAt(path);
    const date = await screen.findByText(text);

    expect(date.getAttribute("datetime")).toBe(day);
    expect(date.parentElement?.textContent).toBe(`Last updated ${text}`);
  });

  it("says the mobile app collects no analytics", async () => {
    renderAt("/privacy");
    await screen.findByRole("heading", { level: 1, name: "Privacy policy" });

    expect(document.body.textContent).toContain("collects no analytics");
    expect(document.body.textContent).toContain("choose Delete account");
  });
});
