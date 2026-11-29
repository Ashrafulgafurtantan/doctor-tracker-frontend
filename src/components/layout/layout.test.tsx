import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { MobileNav } from "./mobile-nav";
import { activeNavItem, isActivePath, NAV_ITEMS } from "./navigation";
import { SidebarContent } from "./sidebar-content";

let pathname = "/dashboard";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

beforeAll(() => {
  // jsdom implements neither <dialog>.showModal nor matchMedia.
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  });
});

afterEach(cleanup);

describe("navigation", () => {
  test("has exactly Dashboard, Doctors and Patients, in that order", () => {
    expect(NAV_ITEMS.map((i) => i.label)).toEqual(["Dashboard", "Doctors", "Patients"]);
  });

  test("a section stays active on its sub-pages only", () => {
    expect(isActivePath("/doctors", "/doctors")).toBe(true);
    expect(isActivePath("/doctors/65a1b2", "/doctors")).toBe(true);
    expect(isActivePath("/doctors-archive", "/doctors")).toBe(false);
    expect(activeNavItem("/patients/1")?.label).toBe("Patients");
    expect(activeNavItem("/login")).toBeUndefined();
  });
});

describe("SidebarContent", () => {
  beforeEach(() => {
    pathname = "/doctors/65a1b2c3d4e5f6a7b8c9d0e1";
  });

  test("marks only the current section with aria-current", () => {
    render(<SidebarContent />);
    const nav = screen.getByRole("navigation", { name: "Primary" });
    const current = within(nav)
      .getAllByRole("link")
      .filter((a) => a.getAttribute("aria-current") === "page");

    expect(current.map((a) => a.textContent)).toEqual(["Doctors"]);
    expect(screen.getByRole("link", { name: "Doctors" }).getAttribute("href")).toBe("/doctors");
  });

  test("calls onNavigate when a link is chosen", () => {
    const onNavigate = vi.fn();
    render(<SidebarContent onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole("link", { name: "Patients" }));
    expect(onNavigate).toHaveBeenCalledOnce();
  });
});

describe("MobileNav", () => {
  const drawer = () => document.querySelector("dialog")!;

  test("opens from the menu button and closes from the close button", () => {
    render(<MobileNav />);
    expect(drawer().hasAttribute("open")).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    expect(drawer().hasAttribute("open")).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Close navigation", hidden: true }));
    expect(drawer().hasAttribute("open")).toBe(false);
  });

  test("closes when a link is chosen or the backdrop is clicked", () => {
    render(<MobileNav />);
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    fireEvent.click(screen.getByRole("link", { name: "Dashboard", hidden: true }));
    expect(drawer().hasAttribute("open")).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    fireEvent.click(drawer());
    expect(drawer().hasAttribute("open")).toBe(false);
  });
});
