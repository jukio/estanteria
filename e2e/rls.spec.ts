import { expect, test } from "@playwright/test";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  anonymousClient,
  deleteE2eBooks,
  rlsCredentials,
  signInAsRlsUser,
  signInAsTestUser,
} from "../scripts/test-user.mts";
import {
  SKIP_NO_CREDENTIALS,
  SKIP_NO_RLS_CREDENTIALS,
  SKIP_NO_SUPABASE,
  hasCredentials,
  hasSupabaseEnv,
} from "./env";

/**
 * Row Level Security, tested against the real database with the PUBLIC key only (no browser).
 * User A is the e2e test user (owns the demo books, which are never touched); user B is a dedicated
 * throwaway account. B creates a book and A must be unable to read, change, delete or forge ownership of it.
 */
test.describe("Row Level Security", () => {
  test.skip(!hasSupabaseEnv(), SKIP_NO_SUPABASE);

  test("un cliente anónimo no ve ni inserta libros", async () => {
    const anon = anonymousClient();

    const { data, error } = await anon.from("books").select("id");
    expect(error).toBeNull();
    expect(data).toEqual([]);

    const insert = await anon.from("books").insert({ title: "E2E RLS anónimo", author: "Anónimo" });
    expect(insert.error).not.toBeNull();
  });

  test.describe("aislamiento entre dos usuarios", () => {
    test.skip(!hasCredentials(), SKIP_NO_CREDENTIALS);
    test.skip(!rlsCredentials(), SKIP_NO_RLS_CREDENTIALS);
    // Make the skip reason visible in the console output, not only in the HTML report.
    if (!rlsCredentials()) process.stdout.write(`[rls] OMITIDO: ${SKIP_NO_RLS_CREDENTIALS}\n`);

    let userA: SupabaseClient;
    let userB: SupabaseClient;
    let userBId: string;
    let bookId: string;
    const title = `E2E RLS ${Date.now()}`;

    test.beforeAll(async () => {
      userA = await signInAsTestUser();
      const userAId = (await userA.auth.getUser()).data.user!.id;
      ({ client: userB, userId: userBId } = await signInAsRlsUser());
      expect(userBId).not.toBe(userAId);

      const { data, error } = await userB
        .from("books")
        .insert({ title, author: "Usuario B" })
        .select("id, user_id")
        .single();
      expect(error).toBeNull();
      expect(data?.user_id).toBe(userBId);
      bookId = data!.id;
    });

    test.afterAll(async () => {
      // D-36: B's leftovers go too (only "E2E%" titles; nothing else is touched).
      if (userB) await deleteE2eBooks(userB);
      if (userA) await deleteE2eBooks(userA);
    });

    test("A no puede leer el libro de B", async () => {
      const byId = await userA.from("books").select("id").eq("id", bookId);
      expect(byId.error).toBeNull();
      expect(byId.data).toEqual([]);

      const byTitle = await userA.from("books").select("id").eq("title", title);
      expect(byTitle.data).toEqual([]);

      const own = await userB.from("books").select("id").eq("id", bookId);
      expect(own.data).toEqual([{ id: bookId }]);
    });

    test("A no puede modificar el libro de B", async () => {
      const update = await userA
        .from("books")
        .update({ title: "E2E RLS secuestrado" })
        .eq("id", bookId)
        .select("id");
      expect(update.data).toEqual([]);

      const reread = await userB.from("books").select("title").eq("id", bookId).single();
      expect(reread.data).toEqual({ title });
    });

    test("A no puede borrar el libro de B", async () => {
      const removal = await userA.from("books").delete().eq("id", bookId).select("id");
      expect(removal.data).toEqual([]);

      const reread = await userB.from("books").select("id").eq("id", bookId);
      expect(reread.data).toEqual([{ id: bookId }]);
    });

    test("A no puede insertar un libro a nombre de B", async () => {
      const forged = await userA
        .from("books")
        .insert({ title: "E2E RLS falsificado", author: "A", user_id: userBId })
        .select("id");
      expect(forged.error).not.toBeNull();
      expect(forged.data).toBeNull();
    });

    test("A no puede reasignar su propio libro a B", async () => {
      const own = await userA
        .from("books")
        .insert({ title: `E2E RLS propio ${Date.now()}`, author: "A" })
        .select("id")
        .single();
      expect(own.error).toBeNull();

      const reassign = await userA
        .from("books")
        .update({ user_id: userBId })
        .eq("id", own.data!.id);
      expect(reassign.error).not.toBeNull();
    });
  });
});
