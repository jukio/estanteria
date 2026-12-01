import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getCurrentUser = vi.hoisted(() => vi.fn());
vi.mock("@/infrastructure/supabase/current-user", () => ({ getCurrentUser }));

import { GuestCtas, HomeCtas } from "./home-ctas";

describe("home CTAs", () => {
  beforeEach(() => getCurrentUser.mockReset());

  it("offers login and sign-up to guests", () => {
    render(<GuestCtas />);

    expect(screen.getByRole("link", { name: "Entrar" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Crear cuenta" })).toHaveAttribute("href", "/registro");
  });

  it("shows the guest buttons when there is no session", async () => {
    getCurrentUser.mockResolvedValue(null);

    render(await HomeCtas());

    expect(screen.getByRole("link", { name: "Entrar" })).toBeInTheDocument();
  });

  it("links signed-in users to their library", async () => {
    getCurrentUser.mockResolvedValue({ id: "u1" });

    render(await HomeCtas());

    expect(screen.getByRole("link", { name: "Ir a mi estantería" })).toHaveAttribute(
      "href",
      "/libros",
    );
    expect(screen.queryByRole("link", { name: "Entrar" })).not.toBeInTheDocument();
  });
});
