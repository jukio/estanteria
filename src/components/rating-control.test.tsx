import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RatingControl } from "./rating-control";

describe("RatingControl", () => {
  it("reports the chosen rating", async () => {
    const onChange = vi.fn();
    render(<RatingControl value={null} onChange={onChange} bookTitle="Dune" />);
    await userEvent.click(screen.getByRole("button", { name: "4 estrellas" }));
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it("shows the current rating as pressed", () => {
    render(<RatingControl value={3} onChange={vi.fn()} bookTitle="Dune" />);
    expect(screen.getByRole("group", { name: "Valoración de Dune" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "3 estrellas" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "1 estrella" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("cannot be used while disabled", async () => {
    const onChange = vi.fn();
    render(<RatingControl value={null} onChange={onChange} disabled bookTitle="Dune" />);
    await userEvent.click(screen.getByRole("button", { name: "5 estrellas" }));
    expect(onChange).not.toHaveBeenCalled();
  });
});
