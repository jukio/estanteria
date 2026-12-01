import { describe, expect, it } from "vitest";
import { bookIdSchema, newBookSchema, ratingSchema, statusSchema } from "./book-schemas";

describe("newBookSchema", () => {
  it("trims title and author and keeps valid notes", () => {
    const result = newBookSchema.parse({
      title: "  Dune ",
      author: " Frank Herbert  ",
      notes: " Épico ",
    });

    expect(result).toEqual({ title: "Dune", author: "Frank Herbert", notes: "Épico" });
  });

  it.each([undefined, null, "", "   "])("turns notes %j into null", (notes) => {
    expect(newBookSchema.parse({ title: "Dune", author: "Herbert", notes }).notes).toBeNull();
  });

  it("accepts the length limits", () => {
    const result = newBookSchema.safeParse({
      title: "t".repeat(200),
      author: "a".repeat(120),
      notes: "n".repeat(1000),
    });

    expect(result.success).toBe(true);
  });

  it.each([
    ["title", { title: "   ", author: "A" }, "Escribe el título."],
    ["title", { author: "A" }, "Escribe el título."],
    [
      "title",
      { title: "t".repeat(201), author: "A" },
      "El título no puede superar los 200 caracteres.",
    ],
    ["author", { title: "T", author: "" }, "Escribe el autor."],
    [
      "author",
      { title: "T", author: "a".repeat(121) },
      "El autor no puede superar los 120 caracteres.",
    ],
    [
      "notes",
      { title: "T", author: "A", notes: "n".repeat(1001) },
      "Las notas no pueden superar los 1000 caracteres.",
    ],
  ])("reports a Spanish error for invalid %s", (field, input, message) => {
    const result = newBookSchema.safeParse(input);

    expect(result.success).toBe(false);
    expect(result.error?.issues).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: [field], message })]),
    );
  });
});

describe("bookIdSchema", () => {
  it("accepts a uuid and rejects anything else", () => {
    expect(bookIdSchema.safeParse("6f1c1a0e-5a3b-4c55-9d52-0d1c7a1b2c3d").success).toBe(true);
    expect(bookIdSchema.safeParse("123").success).toBe(false);
  });
});

describe("statusSchema", () => {
  it("accepts known statuses and rejects unknown ones", () => {
    expect(statusSchema.parse("reading")).toBe("reading");
    expect(statusSchema.safeParse("abandoned").success).toBe(false);
  });
});

describe("ratingSchema", () => {
  it.each([1, 3, 5])("accepts %s", (rating) => {
    expect(ratingSchema.parse(rating)).toBe(rating);
  });

  it.each([0, 6, 2.5, "3"])("rejects %j", (rating) => {
    expect(ratingSchema.safeParse(rating).success).toBe(false);
  });
});
