import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import RootError from "./error";

describe("RootError", () => {
  it("shows a generic message (no internals) and retries on click", async () => {
    const reset = vi.fn();
    render(<RootError error={new Error("SELECT * FROM secret_table failed")} reset={reset} />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Ha ocurrido un error inesperado. Inténtalo de nuevo.",
    );
    expect(screen.queryByText(/secret_table/)).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(reset).toHaveBeenCalledTimes(1);
  });
});
