export function DinoAuthMark({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M7 32V22.4C7 15.1 12.9 9.2 20.2 9.2h4.2l4.2 4.1h4.1a3.1 3.1 0 0 1 3.1 3.1v4.2h-5.2v4.2h-5.2V29h-6.2v3H7Z"
        fill="var(--din-cobalt)"
      />
      <circle cx="24.6" cy="17.3" r="1.25" fill="var(--din-paper)" />
      <path
        d="M17.2 25.2a2.7 2.7 0 1 1 4.1 2.3v2.2h-2.8v-2.2a2.7 2.7 0 0 1-1.3-2.3Z"
        fill="var(--din-paper)"
      />
    </svg>
  )
}
