// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Room from "./Room";
import { useRoom } from "./useRoom";

vi.mock("./useRoom");
afterEach(cleanup);

const state = (joined: boolean) =>
  vi.mocked(useRoom).mockReturnValue({
    available: true,
    joined,
    connecting: false,
    count: 3,
    reactions: [],
    join: vi.fn(),
    leave: vi.fn(),
    send: vi.fn(),
  });

it("keeps the focus when the pill and the dock swap places", () => {
  state(false);
  const { rerender } = render(<Room lang="en" />);
  expect(document.activeElement).toBe(document.body);

  state(true);
  rerender(<Room lang="en" />);
  expect(document.activeElement?.textContent).toContain("3 here");

  state(false);
  rerender(<Room lang="en" />);
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Live visitors" }));
});

it("leaves the focus alone while the visitor is typing elsewhere", () => {
  state(false);
  const ui = () => (
    <>
      <input />
      <Room lang="en" />
    </>
  );
  const { rerender } = render(ui());
  const input = screen.getByRole("textbox");
  input.focus();
  for (const joined of [true, false]) {
    state(joined);
    rerender(ui());
    expect(document.activeElement).toBe(input);
  }
});

it("Escape closes the explainer and returns the focus", () => {
  state(false);
  render(<Room lang="en" />);
  const pill = screen.getByRole("button", { name: "Live visitors" });
  fireEvent.click(pill);
  expect(pill.getAttribute("aria-expanded")).toBe("true");
  screen.getByRole("button", { name: /Join the room/ }).focus();
  fireEvent.keyDown(document.activeElement as Element, { key: "Escape" });
  expect(pill.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(pill);
});
