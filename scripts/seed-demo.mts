/**
 * Seeds the test user's library with demo books. Idempotent: does nothing if the user already has books.
 * Signs in with the PUBLIC key as E2E_EMAIL, so Row Level Security applies exactly as in the app.
 *
 * Usage: npm run seed:demo            (idempotent)
 *        npm run seed:demo:reset      (deletes ALL the test user's books, then restores the demo state)
 */
import { signInAsTestUser } from "./test-user.mts";

type Status = "pending" | "reading" | "read";
type DemoBook = {
  title: string;
  author: string;
  status: Status;
  rating?: number;
  finished_at?: string;
  notes?: string;
};

/** The single source of truth for the demo state: 2 pending, 2 reading, 4 read. */
const DEMO_BOOKS: DemoBook[] = [
  { title: "Cien años de soledad", author: "Gabriel García Márquez", status: "pending" },
  { title: "La sombra del viento", author: "Carlos Ruiz Zafón", status: "pending" },
  {
    title: "Patria",
    author: "Fernando Aramburu",
    status: "reading",
    notes: "Voy por la mitad. Los capítulos cortos se leen solos.",
  },
  { title: "El Quijote", author: "Miguel de Cervantes", status: "reading" },
  {
    title: "Pedro Páramo",
    author: "Juan Rulfo",
    status: "read",
    rating: 5,
    finished_at: "2025-02-14T20:00:00Z",
    notes: "Breve y rotundo. Hay que releerlo.",
  },
  {
    title: "La carretera",
    author: "Cormac McCarthy",
    status: "read",
    rating: 4,
    finished_at: "2025-07-03T18:30:00Z",
  },
  {
    title: "Tokio blues",
    author: "Haruki Murakami",
    status: "read",
    rating: 3,
    finished_at: "2025-11-22T21:15:00Z",
    notes: "Me gustó más el ambiente que la trama.",
  },
  {
    title: "Nada",
    author: "Carmen Laforet",
    status: "read",
    rating: 4,
    finished_at: "2026-01-18T19:00:00Z",
  },
];

async function main(): Promise<void> {
  const supabase = await signInAsTestUser();

  const reset = process.argv.includes("--reset");
  if (reset) {
    // RLS limits this to the signed-in test user's own rows.
    const { error: deleteError } = await supabase.from("books").delete().not("id", "is", null);
    if (deleteError) throw new Error(`No se pudieron borrar los libros: ${deleteError.message}`);
  }

  const { count, error: countError } = await supabase
    .from("books")
    .select("id", { count: "exact", head: true });
  if (countError) throw new Error(`No se pudieron leer los libros: ${countError.message}`);
  if (count && count > 0) {
    process.stdout.write("ya hay libros\n");
    return;
  }

  const { error } = await supabase.from("books").insert(DEMO_BOOKS);
  if (error) throw new Error(`No se pudieron insertar los libros: ${error.message}`);
  process.stdout.write(`Insertados ${DEMO_BOOKS.length} libros de demostración.\n`);
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
