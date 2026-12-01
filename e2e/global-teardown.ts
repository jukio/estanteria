import {
  deleteE2eBooks,
  rlsCredentials,
  signInAsRlsUser,
  signInAsTestUser,
} from "../scripts/test-user.mts";
import { canRunAuthenticated } from "./env";

/** D-36: whatever a test left behind (crash, timeout), nothing with the "E2E" prefix survives. */
export default async function globalTeardown(): Promise<void> {
  if (!canRunAuthenticated()) return;
  const supabase = await signInAsTestUser();
  const removed = await deleteE2eBooks(supabase);
  process.stdout.write(`[teardown] libros E2E eliminados: ${removed}\n`);

  const { count, error } = await supabase
    .from("books")
    .select("id", { count: "exact", head: true })
    .like("title", "E2E%");
  if (error || count !== 0) {
    throw new Error(`[teardown] quedan libros E2E en la base (D-36): ${count ?? "?"}`);
  }

  // The RLS test's second account must not leave books behind either.
  if (rlsCredentials()) {
    const { client } = await signInAsRlsUser();
    const removedRls = await deleteE2eBooks(client);
    process.stdout.write(`[teardown] libros E2E (usuario RLS) eliminados: ${removedRls}\n`);
  }
}
