type Props = {
  value: number | null;
  onChange: (rating: number) => void;
  disabled?: boolean;
  bookTitle: string;
};

const STARS = [1, 2, 3, 4, 5] as const;

export function RatingControl({ value, onChange, disabled, bookTitle }: Props) {
  return (
    <div role="group" aria-label={`Valoración de ${bookTitle}`} className="inline-flex">
      {STARS.map((star) => {
        const filled = value !== null && star <= value;
        return (
          <button
            key={star}
            type="button"
            disabled={disabled}
            aria-pressed={value === star}
            aria-label={`${star} ${star === 1 ? "estrella" : "estrellas"}`}
            onClick={() => onChange(star)}
            className={`grid size-8 place-items-center rounded-control transition-colors duration-150 hover:text-star focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 ${
              filled ? "text-star" : "text-star-empty"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-5"
              fill={filled ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinejoin="round"
            >
              <path d="m12 2.8 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.6l-5.9 3.2 1.2-6.5L2.5 9.7l6.6-.9L12 2.8Z" />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
