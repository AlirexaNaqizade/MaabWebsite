const icons = {
  camera: 'M4 6h3l2-3h6l2 3h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2',
  circleCheck: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM8.5 12l2.5 2.5 4.5-5',
  circlePause: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM10 9v6m4-6v6',
  triangleAlert: 'M10.3 4.5 2.2 18.5A1.7 1.7 0 0 0 3.7 21h16.6a1.7 1.7 0 0 0 1.5-2.5l-8.1-14a2 2 0 0 0-3.4 0ZM12 9v4m0 4h.01',
  truck: 'M1 18V6a2 2 0 0 1 2-2h11v14H8m-7 0h3m10 0h2m4 0h3v-5l-4-5h-5M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  wrench: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-7.9 7.9a2.1 2.1 0 0 1-3-3l7.9-7.9a6 6 0 0 1 7.9-7.9Z',
  plus: 'M12 5v14M5 12h14',
  trash: 'M4 6h16M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 6l1 14a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7',
  chevronRight: 'm9 5 7 7-7 7',
  chevronLeft: 'm15 5-7 7 7 7',
  document: 'M6 3h8l4 4v14H6ZM14 3v5h4M9 12h6m-6 4h6',
  person: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 8 0 1 1 16 0',
  people: 'M15 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM6 20v-2a6 6 0 0 1 12 0v2ZM5 6a2.5 2.5 0 1 0 0 5m14-5a2.5 2.5 0 1 1 0 5M4 13a4 4 0 0 0-3 4v2m19-6a4 4 0 0 1 3 4v2',
  calendar: 'M6 3v4m12-4v4M3 10h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
  location: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  package: 'm12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
  scales: 'M12 3v18m-5 0h10M4 7l8-2 8 2M4 7l-3 9h6L4 7Zm16 0-3 9h6l-3-9Z',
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
