import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/api/errors";
import { LoginForm } from "./login-form";

const replace = vi.fn();
let search = new URLSearchParams();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => search,
}));

const login = vi.fn();
let status = "unauthenticated";
vi.mock("@/lib/auth/auth-provider", () => ({
  useAuth: () => ({ status, login }),
}));

beforeEach(() => {
  replace.mockReset();
  login.mockReset();
  status = "unauthenticated";
  search = new URLSearchParams();
});
afterEach(cleanup);

const email = () => screen.getByLabelText(/^Email/) as HTMLInputElement;
const password = () => screen.getByLabelText(/^Password/) as HTMLInputElement;
const submit = () => fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

describe("LoginForm", () => {
  test("empty submit shows both field errors, focuses email and does not call the API", () => {
    render(<LoginForm />);
    submit();

    expect(screen.getByText("Enter your email address")).toBeDefined();
    expect(screen.getByText("Enter your password")).toBeDefined();
    expect(email().getAttribute("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(email());
    expect(login).not.toHaveBeenCalled();
  });

  test("rejects a malformed email before calling the API", () => {
    render(<LoginForm />);
    fireEvent.change(email(), { target: { value: "not-an-email" } });
    fireEvent.change(password(), { target: { value: "x" } });
    submit();

    expect(screen.getByText("Enter a valid email address")).toBeDefined();
    expect(login).not.toHaveBeenCalled();
  });

  test("wrong credentials show one message and keep the input; email sent trimmed show one message and keep the input", async () => {
    login.mockRejectedValue(new ApiError(401, "UNAUTHORIZED", "Invalid email or password"));
    render(<LoginForm />);
    fireEvent.change(email(), { target: { value: "  admin@example.com " } });
    fireEvent.change(password(), { target: { value: "wrong-password" } });
    submit();

    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      "Email or password is incorrect.",
    );
    expect(login).toHaveBeenCalledWith("admin@example.com", "wrong-password");
    // type="email" inputs drop surrounding spaces themselves (HTML value sanitization).
    expect(email().value).toBe("admin@example.com");
    expect(password().value).toBe("wrong-password");
  });

  test("shows the server's rate-limit message and a network message", async () => {
    login.mockRejectedValueOnce(
      new ApiError(429, "RATE_LIMITED", "Too many login attempts, try again later"),
    );
    render(<LoginForm />);
    fireEvent.change(email(), { target: { value: "admin@example.com" } });
    fireEvent.change(password(), { target: { value: "pw" } });
    submit();
    expect((await screen.findByRole("alert")).textContent).toBe(
      "Too many login attempts, try again later",
    );

    login.mockRejectedValueOnce(new ApiError(0, "NETWORK_ERROR", "Could not reach the server"));
    submit();
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toBe(
        "Can't reach the server. Check your connection and try again.",
      ),
    );
  });

  test("disables the form while signing in, preventing double submits", async () => {
    login.mockReturnValue(new Promise(() => {}));
    render(<LoginForm />);
    fireEvent.change(email(), { target: { value: "admin@example.com" } });
    fireEvent.change(password(), { target: { value: "pw" } });
    submit();

    const button = await screen.findByRole("button", { name: "Signing in…" });
    expect(button).toHaveProperty("disabled", true);
    expect(email().disabled).toBe(true);
    fireEvent.click(button);
    expect(login).toHaveBeenCalledTimes(1);
  });

  test("show/hide password toggles the input type and its pressed state", () => {
    render(<LoginForm />);
    const toggle = screen.getByRole("button", { name: "Show password" });
    fireEvent.click(toggle);
    expect(password().type).toBe("text");
    expect(screen.getByRole("button", { name: "Hide password" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  test("redirects to a safe ?next= once authenticated, ignoring external targets", () => {
    status = "authenticated";
    search = new URLSearchParams({ next: "/doctors/1" });
    render(<LoginForm />);
    expect(replace).toHaveBeenCalledWith("/doctors/1");

    cleanup();
    replace.mockReset();
    search = new URLSearchParams({ next: "https://evil.example" });
    render(<LoginForm />);
    expect(replace).toHaveBeenCalledWith("/dashboard");
  });

  test("explains an expired session", () => {
    search = new URLSearchParams({ reason: "expired" });
    render(<LoginForm />);
    expect(screen.getByRole("status").textContent).toContain("Your session expired");
  });
});
