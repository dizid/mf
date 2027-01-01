import { Suspense } from 'react'
import { TIERS, TierName } from '@/lib/stripe'
import { Card } from '@/components/ui/Card'
import { PricingCard } from '@/components/PricingCard'
import { PricingPageClient } from '@/components/PricingPageClient'
import { isAuthenticated, isProUser } from '@/lib/password-auth'

export const dynamic = 'force-dynamic'

export default async function PricingPage() {
  // Check actual Pro status from database. If the database can't be reached
  // (e.g. DATABASE_URL not set on the host), show the plans with Free as the
  // current tier instead of crashing the whole page with a 500.
  const isPro = await isProUser().catch((error: unknown) => {
    console.error('Pricing page: could not read Pro status from the database', error)
    return false
  })
  const currentTier: TierName = isPro ? 'pro' : 'free'
  const isSignedIn = await isAuthenticated()

  return (
    <div className="p-4 pb-24">
      <Suspense fallback={null}>
        <PricingPageClient />
      </Suspense>

      {/* Header */}
      <header className="mb-8 text-center">
        <h1 className="text-heading font-bold text-gray-900 mb-2">
          Choose Your Plan
        </h1>
        <p className="text-body text-gray-600">
          Start free, upgrade when you need more
        </p>
      </header>

      {/* Pricing Cards */}
      <div className="space-y-4">
        {(Object.entries(TIERS) as [TierName, typeof TIERS[TierName]][]).map(
          ([tierKey, tier]) => (
            <PricingCard
              key={tierKey}
              tierKey={tierKey}
              tier={tier}
              isCurrentTier={currentTier === tierKey}
              isSignedIn={isSignedIn}
            />
          )
        )}
      </div>

      {/* FAQ Section */}
      <section className="mt-12">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Frequently Asked Questions
        </h2>

        <div className="space-y-4">
          <Card>
            <h3 className="font-medium text-gray-900 mb-2">
              Can I cancel anytime?
            </h3>
            <p className="text-body text-gray-600">
              Yes! You can cancel your subscription at any time. You&apos;ll keep access until the end of your billing period.
            </p>
          </Card>

          <Card>
            <h3 className="font-medium text-gray-900 mb-2">
              What happens to my data if I downgrade?
            </h3>
            <p className="text-body text-gray-600">
              Your data is never deleted. If you exceed limits after downgrading, you won&apos;t be able to create new items until you&apos;re under the limit.
            </p>
          </Card>

          <Card>
            <h3 className="font-medium text-gray-900 mb-2">
              Do you offer refunds?
            </h3>
            <p className="text-body text-gray-600">
              We offer a 14-day money-back guarantee. Contact us if you&apos;re not satisfied.
            </p>
          </Card>
        </div>
      </section>
    </div>
  )
}
