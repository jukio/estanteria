import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 rounded-control font-serif text-xl font-semibold tracking-tight text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      <svg aria-hidden="true" viewBox="0 0 32 32" className="size-8" fill="none">
        <rect width="32" height="32" rx="8" className="fill-accent" />
        <path
          d="M9 8.5h10.5A2.5 2.5 0 0 1 22 11v12.5H11.5A2.5 2.5 0 0 1 9 21V8.5Z"
          className="fill-accent-contrast"
        />
        <path
          d="M12.5 12.5h6M12.5 15.5h4"
          className="stroke-accent"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      Estantería
    </Link>
  );
}
