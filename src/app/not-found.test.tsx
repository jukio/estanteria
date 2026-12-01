import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import NotFound from "./not-found";

describe("NotFound", () => {
  it("explains the problem and links back home", () => {
    render(<NotFound />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Esta página no está en la estantería" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al inicio" })).toHaveAttribute("href", "/");
  });
});
