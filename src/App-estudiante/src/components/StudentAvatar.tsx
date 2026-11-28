export function StudentAvatar() {
  return (
    <svg
      viewBox="0 0 64 64"
      width="44"
      height="44"
      aria-hidden="true"
      className="shrink-0 rounded-full bg-secondary"
    >
      <circle cx="32" cy="31" r="20" fill="var(--avatar-skin)" />
      <path d="M11 28C9 7 50 2 53 27L44 21 35 22 26 17 17 27Z" fill="var(--avatar-hair)" />
      <path d="M8 64C9 43 54 43 56 64" fill="var(--primary)" />
      <circle cx="24" cy="30" r="2" fill="var(--avatar-hair)" />
      <circle cx="40" cy="30" r="2" fill="var(--avatar-hair)" />
      <path
        d="M25 39Q32 45 39 39"
        fill="none"
        stroke="var(--avatar-hair)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
