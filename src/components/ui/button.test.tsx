import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { Button } from "./button";
import { IconButton } from "./icon-button";

afterEach(cleanup);

describe("Button", () => {
  test("defaults to type=button so it never submits a form by accident", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" }).getAttribute("type")).toBe("button");
  });

  test("loading disables the button and marks it busy", () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Saving
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Saving" });
    fireEvent.click(button);

    expect(button).toHaveProperty("disabled", true);
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("IconButton", () => {
  test("exposes its label as the accessible name", () => {
    render(
      <IconButton label="Open navigation">
        <svg aria-hidden />
      </IconButton>,
    );
    expect(screen.getByRole("button", { name: "Open navigation" })).toBeDefined();
  });
});
