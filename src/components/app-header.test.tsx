import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppHeader } from "./app-header";

describe("AppHeader", () => {
  it("shows the user and signs out", async () => {
    const signOut = vi.fn(async () => {});
    render(<AppHeader email="ana@example.com" signOutAction={signOut} />);
    expect(screen.getAllByText("ana@example.com").length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));
    expect(signOut).toHaveBeenCalledTimes(1);
  });
});
