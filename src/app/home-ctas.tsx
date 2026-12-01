import Link from "next/link";
import { buttonStyles } from "@/components/button-styles";
import { getCurrentUser } from "@/infrastructure/supabase/current-user";

/** Call-to-action buttons. Static fallback for guests; swaps for signed-in users once resolved. */
export function GuestCtas() {
  return (
    <>
      <Link href="/login" className={buttonStyles({ size: "lg" })}>
        Entrar
      </Link>
      <Link href="/registro" className={buttonStyles({ variant: "secondary", size: "lg" })}>
        Crear cuenta
      </Link>
    </>
  );
}

export async function HomeCtas() {
  const user = await getCurrentUser();
  if (!user) return <GuestCtas />;
  return (
    <Link href="/libros" className={buttonStyles({ size: "lg" })}>
      Ir a mi estantería
    </Link>
  );
}
