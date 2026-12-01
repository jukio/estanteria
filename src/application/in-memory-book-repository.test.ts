import { afterEach, describe, expect, it, vi } from "vitest";
import { makeBook } from "@/test/builders";
import { fixedClock, systemClock } from "./clock";
import { InMemoryBookRepository } from "./in-memory-book-repository";

const createdAt = new Date("2026-05-01T08:00:00Z");
const clock = fixedClock(createdAt);

describe("InMemoryBookRepository", () => {
  it("creates pending books stamped by the clock", async () => {
    const repo = new InMemoryBookRepository(clock);

    const book = await repo.create({ title: "Dune", author: "Herbert", notes: null });

    expect(book).toMatchObject({
      title: "Dune",
      status: "pending",
      rating: null,
      createdAt,
      finishedAt: null,
    });
    expect(await repo.findById(book.id)).toEqual(book);
  });

  it("lists the seeded books", async () => {
    const book = makeBook();

    expect(await new InMemoryBookRepository(clock, [book]).list()).toEqual([book]);
  });

  it("returns null when a book does not exist", async () => {
    expect(await new InMemoryBookRepository(clock).findById("missing")).toBeNull();
  });

  it("updates an existing book and rejects an unknown one", async () => {
    const book = makeBook();
    const repo = new InMemoryBookRepository(clock, [book]);

    const updated = await repo.update({ ...book, title: "Otro" });

    expect((await repo.findById(book.id))?.title).toBe("Otro");
    expect(updated.title).toBe("Otro");
    await expect(repo.update(makeBook({ id: "missing" }))).rejects.toThrow();
  });

  it("removes books and ignores unknown ids", async () => {
    const book = makeBook();
    const repo = new InMemoryBookRepository(clock, [book]);

    await repo.remove("missing");
    await repo.remove(book.id);

    expect(await repo.list()).toEqual([]);
  });
});

describe("clocks", () => {
  afterEach(() => vi.useRealTimers());

  it("fixedClock always returns the given date", () => {
    expect(fixedClock(createdAt).now()).toBe(createdAt);
  });

  it("systemClock follows the (faked) system time", () => {
    vi.useFakeTimers();
    vi.setSystemTime(createdAt);

    expect(systemClock.now()).toEqual(createdAt);
  });
});
