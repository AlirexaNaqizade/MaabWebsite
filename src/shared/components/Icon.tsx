const icons = {
  document: 'M6 3h8l4 4v14H6ZM14 3v5h4M9 12h6m-6 4h6',
  person: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 8 0 1 1 16 0',
  people: 'M15 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM6 20v-2a6 6 0 0 1 12 0v2ZM5 6a2.5 2.5 0 1 0 0 5m14-5a2.5 2.5 0 1 1 0 5M4 13a4 4 0 0 0-3 4v2m19-6a4 4 0 0 1 3 4v2',
  calendar: 'M6 3v4m12-4v4M3 10h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
  location: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  sunny: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1m-2 6a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
  cloudy: 'M6 18a4 4 0 1 1 0-8 6 6 0 0 1 11-2 5 5 0 0 1 2 10H6Z',
  rainy: 'M6 16a4 4 0 1 1 0-8 6 6 0 0 1 11-2 5 5 0 0 1 2 10H6Zm2 3-1 2m5-2-1 2m5-2-1 2',
}

export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      className="form-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  )
}
