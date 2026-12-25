interface DataUnavailableProps {
  /** Page to reload when the visitor taps "Try again" (usually the current page) */
  retryHref: string
}

/**
 * Notice shown when a page can't read its data, e.g. the database is down or
 * not configured on the host. It replaces the crash screen ("Something went
 * wrong", HTTP 500) so visitors still get a working page and a way to retry.
 *
 * Server component: no client JS. "Try again" is a plain link so it does a
 * full reload and asks the server for fresh data.
 */
export function DataUnavailable({ retryHref }: DataUnavailableProps) {
  return (
    <div role="status" className="bg-white rounded-xl p-6 shadow-sm text-center">
      {/* Exclamation-circle icon */}
      <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg
          className="w-7 h-7 text-gray-700"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>

      <h2 className="text-lg font-semibold text-gray-900 mb-2">
        App data can&apos;t be loaded right now
      </h2>
      <p className="text-body text-gray-700 mb-6">
        The data service isn&apos;t responding. Please try again in a few minutes.
      </p>

      {/* Plain <a> on purpose: full reload so the server fetches fresh data */}
      <a
        href={retryHref}
        className="flex items-center justify-center gap-2 w-full min-h-touch bg-primary text-white font-semibold text-body rounded-xl active:bg-primary-dark"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
        Try again
      </a>
    </div>
  )
}
