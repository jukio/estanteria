import { Logo } from "./logo";
import { SubmitButton } from "./submit-button";

type Props = { email: string; signOutAction: () => Promise<void> };

export function AppHeader({ email, signOutAction }: Props) {
  return (
    <header className="border-b border-line bg-surface/70 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Logo />
        <div className="flex min-w-0 items-center gap-3">
          <span className="hidden truncate text-sm text-ink-muted sm:block" title={email}>
            {email}
          </span>
          <form action={signOutAction}>
            <SubmitButton variant="secondary" size="sm" pendingLabel="Saliendo…">
              Cerrar sesión
            </SubmitButton>
          </form>
        </div>
      </div>
      <p className="truncate border-t border-line px-4 py-1.5 text-center text-xs text-ink-muted sm:hidden">
        {email}
      </p>
    </header>
  );
}
