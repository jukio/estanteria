import { beforeEach, describe, expect, it, vi } from "vitest";
import type { BookRepository } from "@/application";
import { makeBook } from "@/test/builders";

const mocks = vi.hoisted(() => ({
  getLibraryContext: vi.fn(),
  revalidatePath: vi.fn(),
}));
vi.mock("./library-context", () => ({ getLibraryContext: mocks.getLibraryContext }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));

import { addBookAction, changeStatusAction, deleteBookAction, rateBookAction } from "./actions";

const INTERNAL_ERROR = new Error("connection refused at db.internal:5432");
const GENERIC = "Algo ha salido mal. Inténtalo de nuevo en unos minutos.";
const EXPIRED = "Tu sesión ha caducado. Vuelve a entrar.";
const INVALID = "La petición no es válida.";
const FINISHED_AT = new Date("2026-03-14T12:00:00Z");

const ID = "6f1c1a0e-5a3b-4c55-9d52-0d1c7a1b2c3d";

const makeRepo = (overrides: Partial<BookRepository> = {}): BookRepository => ({
  list: vi.fn(async () => []),
  findById: vi.fn(async () => makeBook({ id: ID })),
  create: vi.fn(async (data) => makeBook({ ...data })),
  update: vi.fn(async (book) => book),
  remove: vi.fn(async () => {}),
  ...overrides,
});

const signedIn = (repo: BookRepository) =>
  mocks.getLibraryContext.mockResolvedValue({ user: { id: "u1" }, repo });
const signedOut = () => mocks.getLibraryContext.mockResolvedValue(null);

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  Object.entries(fields).forEach(([key, value]) => data.set(key, value));
  return data;
};

const expectRepoUntouched = (repo: BookRepository) =>
  Object.values(repo).forEach((method) => expect(method).not.toHaveBeenCalled());

beforeEach(() => vi.clearAllMocks());

describe("addBookAction", () => {
  const input = () => form({ title: "Dune", author: "Herbert" });
  const values = { title: "Dune", author: "Herbert", notes: "" };

  it("creates the book, revalidates and returns ok", async () => {
    const repo = makeRepo();
    signedIn(repo);
    const state = await addBookAction(
      null,
      form({ title: " Dune ", author: "Herbert", notes: "" }),
    );
    expect(state).toEqual({ ok: true });
    expect(repo.create).toHaveBeenCalledWith({ title: "Dune", author: "Herbert", notes: null });
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/libros");
  });

  it("returns field errors and the typed values without reaching the use case", async () => {
    const repo = makeRepo();
    signedIn(repo);
    const state = await addBookAction(null, form({ title: "", author: "Herbert" }));
    expect(state).toEqual({
      ok: false,
      values: { title: "", author: "Herbert", notes: "" },
      fieldErrors: { title: ["Escribe el título."] },
    });
    expectRepoUntouched(repo);
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it("reports an expired session", async () => {
    signedOut();
    expect(await addBookAction(null, input())).toEqual({ ok: false, values, message: EXPIRED });
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it("does not leak internal errors", async () => {
    signedIn(makeRepo({ create: vi.fn().mockRejectedValue(INTERNAL_ERROR) }));
    const state = await addBookAction(null, input());
    expect(state).toEqual({ ok: false, values, message: GENERIC });
    expect(JSON.stringify(state)).not.toContain("db.internal");
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });
});

describe("changeStatusAction", () => {
  it("changes the status and revalidates", async () => {
    const repo = makeRepo();
    signedIn(repo);
    expect(await changeStatusAction(ID, "reading")).toEqual({ ok: true });
    expect(repo.update).toHaveBeenCalledWith(expect.objectContaining({ status: "reading" }));
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/libros");
  });

  it.each([
    ["an invalid id", "not-a-uuid", "reading"],
    ["an invalid status", ID, "abandoned"],
  ])("rejects %s before the use case", async (_label, id, status) => {
    const repo = makeRepo();
    signedIn(repo);
    expect(await changeStatusAction(id, status)).toEqual({ ok: false, message: INVALID });
    expectRepoUntouched(repo);
  });

  it("reports an expired session", async () => {
    signedOut();
    expect(await changeStatusAction(ID, "reading")).toEqual({ ok: false, message: EXPIRED });
  });

  it.each(["findById", "update"] as const)("hides internal errors from %s", async (method) => {
    signedIn(makeRepo({ [method]: vi.fn().mockRejectedValue(INTERNAL_ERROR) }));
    const result = await changeStatusAction(ID, "reading");
    expect(result).toEqual({ ok: false, message: GENERIC });
    expect(JSON.stringify(result)).not.toContain("db.internal");
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });
});

describe("rateBookAction", () => {
  const readBook = () => makeBook({ id: ID, status: "read", finishedAt: FINISHED_AT });

  it("rates a read book", async () => {
    const repo = makeRepo({ findById: vi.fn(async () => readBook()) });
    signedIn(repo);
    expect(await rateBookAction(ID, 5)).toEqual({ ok: true });
    expect(repo.update).toHaveBeenCalledWith(expect.objectContaining({ rating: 5 }));
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/libros");
  });

  it.each([0, 6, 2.5, "5", null])("rejects the rating %s before the use case", async (rating) => {
    const repo = makeRepo();
    signedIn(repo);
    expect(await rateBookAction(ID, rating)).toEqual({ ok: false, message: INVALID });
    expectRepoUntouched(repo);
  });

  it("rejects an invalid id before the use case", async () => {
    const repo = makeRepo();
    signedIn(repo);
    expect(await rateBookAction("nope", 4)).toEqual({ ok: false, message: INVALID });
    expectRepoUntouched(repo);
  });

  it("returns the domain message when the book is not read yet", async () => {
    signedIn(makeRepo());
    expect(await rateBookAction(ID, 4)).toEqual({
      ok: false,
      message: "Solo puedes valorar los libros que ya has leído.",
    });
  });

  it("reports an expired session", async () => {
    signedOut();
    expect(await rateBookAction(ID, 4)).toEqual({ ok: false, message: EXPIRED });
  });

  it.each(["findById", "update"] as const)("hides internal errors from %s", async (method) => {
    signedIn(
      makeRepo({
        findById: vi.fn(async () => readBook()),
        [method]: vi.fn().mockRejectedValue(INTERNAL_ERROR),
      }),
    );
    const result = await rateBookAction(ID, 4);
    expect(result).toEqual({ ok: false, message: GENERIC });
    expect(JSON.stringify(result)).not.toContain("db.internal");
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });
});

describe("deleteBookAction", () => {
  it("deletes and revalidates", async () => {
    const repo = makeRepo();
    signedIn(repo);
    expect(await deleteBookAction(ID)).toEqual({ ok: true });
    expect(repo.remove).toHaveBeenCalledWith(ID);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/libros");
  });

  it("rejects an invalid id before the use case", async () => {
    const repo = makeRepo();
    signedIn(repo);
    expect(await deleteBookAction("1; drop table books")).toEqual({ ok: false, message: INVALID });
    expectRepoUntouched(repo);
  });

  it("reports an expired session", async () => {
    signedOut();
    expect(await deleteBookAction(ID)).toEqual({ ok: false, message: EXPIRED });
  });

  it("says when the book does not exist", async () => {
    signedIn(makeRepo({ findById: vi.fn(async () => null) }));
    expect(await deleteBookAction(ID)).toEqual({
      ok: false,
      message: "No hemos encontrado ese libro.",
    });
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });

  it.each(["findById", "remove"] as const)("hides internal errors from %s", async (method) => {
    signedIn(makeRepo({ [method]: vi.fn().mockRejectedValue(INTERNAL_ERROR) }));
    const result = await deleteBookAction(ID);
    expect(result).toEqual({ ok: false, message: GENERIC });
    expect(JSON.stringify(result)).not.toContain("db.internal");
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });
});
