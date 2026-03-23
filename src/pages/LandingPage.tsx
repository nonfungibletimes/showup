import { useState } from 'react'
import { ArrowRight, Bell, CalendarSync, ChartLine, Link as LinkIcon, MessageSquareShare, PhoneCall, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const painPoints = [
  { title: 'Missed revenue every month', body: 'No-shows quietly drain 8-20% of booked revenue without warning.' },
  { title: 'Manual reminders waste hours', body: 'Front desk staff chase confirmations instead of serving clients.' },
  { title: 'Empty slots stay empty', body: 'Late cancellations leave openings you could still fill with waitlisted clients.' },
]

const features = [
  { title: 'Multi-channel reminders', icon: MessageSquareShare, body: 'SMS, email, and voice reminders in one flow.' },
  { title: 'Waitlist auto-fill', icon: CalendarSync, body: 'Auto-match cancellations to best-fit waitlist clients.' },
  { title: 'Risk scoring', icon: TriangleAlert, body: 'Flag high-risk clients before they no-show again.' },
  { title: 'Analytics dashboard', icon: ChartLine, body: 'Track show rate, no-shows, and saved revenue in real-time.' },
  { title: 'Sequence builder', icon: Bell, body: 'Build reminder cadences by channel and hours-before.' },
  { title: 'Integrations-ready', icon: LinkIcon, body: 'Designed to connect with your scheduling and CRM tools.' },
]

const pricing = [
  { name: 'Solo', price: '$29', subtitle: 'Up to 50 appts/month', bullets: ['SMS + email reminders', 'Risk scoring', 'Basic analytics'] },
  { name: 'Pro', price: '$59', subtitle: 'Up to 200 appts/month', bullets: ['Everything in Solo', 'Waitlist auto-fill', 'Advanced sequences'], featured: true },
  { name: 'Business', price: '$99', subtitle: 'Unlimited + voice reminders', bullets: ['Everything in Pro', 'Voice reminders', 'Priority support'] },
]

const faqs = [
  { q: 'How quickly can we start?', a: 'Most businesses can connect and launch reminders the same day.' },
  { q: 'Do reminders support voice calls?', a: 'Yes—Business tier includes automated voice reminder calls.' },
  { q: 'Can I customize reminder templates?', a: 'Absolutely. You can edit templates and insert dynamic variables.' },
  { q: 'Will this work for salons, clinics, and coaching?', a: 'Yes. ShowUp is designed for any appointment-based business.' },
  { q: 'Do you offer a free trial?', a: 'Yes, all plans include a free trial period with full product access.' },
]

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className='bg-gradient-to-b from-indigo-50 to-white px-4 py-10 dark:from-slate-950 dark:to-slate-950'>
      <div className='mx-auto max-w-6xl space-y-20'>
        <section className='grid gap-8 rounded-2xl border border-indigo-100 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:grid-cols-2'>
          <div className='space-y-5'>
            <p className='inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300'>
              <PhoneCall className='h-4 w-4' /> AI appointment retention platform
            </p>
            <h1 className='text-4xl font-bold tracking-tight md:text-5xl'>Stop losing money to no-shows</h1>
            <p className='text-lg text-slate-600 dark:text-slate-300'>
              Most service businesses lose <strong>$3K–$12K/year</strong> from no-shows. ShowUp uses intelligent reminders,
              risk scoring, and waitlist automation to recover that revenue.
            </p>
            <div className='flex flex-wrap gap-3'>
              <Link to='/signup'><Button className='inline-flex items-center gap-2'>Start free trial <ArrowRight className='h-4 w-4' /></Button></Link>
              <Link to='/login'><Button className='bg-white text-slate-800 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-100'>Log in</Button></Link>
            </div>
          </div>
          <Card className='bg-indigo-600 text-white dark:bg-indigo-700'>
            <h3 className='text-lg font-semibold'>Revenue impact snapshot</h3>
            <ul className='mt-4 space-y-3 text-sm'>
              <li>• 12 no-shows/month × $85 average appointment = $1,020/month lost</li>
              <li>• 35% reduction in no-shows = +$4,284 recovered annually</li>
              <li>• Add waitlist auto-fill and recover even more</li>
            </ul>
          </Card>
        </section>

        <section>
          <h2 className='mb-6 text-3xl font-bold'>Why teams switch to ShowUp</h2>
          <div className='grid gap-4 md:grid-cols-3'>
            {painPoints.map((item) => (
              <Card key={item.title} className='space-y-2'>
                <h3 className='text-lg font-semibold'>{item.title}</h3>
                <p className='text-sm text-slate-600 dark:text-slate-300'>{item.body}</p>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <h2 className='mb-6 text-3xl font-bold'>Built to prevent no-shows end-to-end</h2>
          <div className='grid gap-4 md:grid-cols-3'>
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <Card key={feature.title} className='space-y-3'>
                  <div className='inline-flex rounded-lg bg-indigo-100 p-2 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'>
                    <Icon className='h-5 w-5' />
                  </div>
                  <h3 className='font-semibold'>{feature.title}</h3>
                  <p className='text-sm text-slate-600 dark:text-slate-300'>{feature.body}</p>
                </Card>
              )
            })}
          </div>
        </section>

        <section>
          <h2 className='mb-6 text-3xl font-bold'>Simple pricing, fast ROI</h2>
          <div className='grid gap-4 md:grid-cols-3'>
            {pricing.map((tier) => (
              <Card key={tier.name} className={tier.featured ? 'border-indigo-300 ring-2 ring-indigo-200 dark:border-indigo-500' : ''}>
                <p className='text-sm font-semibold uppercase tracking-wider text-slate-500'>{tier.name}</p>
                <p className='mt-2 text-4xl font-bold'>{tier.price}</p>
                <p className='text-sm text-slate-500'>{tier.subtitle}</p>
                <ul className='mt-4 space-y-2 text-sm'>
                  {tier.bullets.map((bullet) => <li key={bullet}>• {bullet}</li>)}
                </ul>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <h2 className='mb-6 text-3xl font-bold'>FAQ</h2>
          <div className='space-y-3'>
            {faqs.map((faq, index) => (
              <Card key={faq.q} className='p-0'>
                <button className='w-full px-4 py-4 text-left font-semibold' onClick={() => setOpenFaq(openFaq === index ? null : index)}>
                  {faq.q}
                </button>
                {openFaq === index && <p className='border-t border-slate-200 px-4 py-3 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300'>{faq.a}</p>}
              </Card>
            ))}
          </div>
        </section>

        <footer className='rounded-2xl bg-slate-900 p-8 text-center text-white'>
          <h3 className='text-2xl font-bold'>Ready to protect your schedule and revenue?</h3>
          <p className='mt-2 text-slate-300'>Get started today and turn no-show losses into predictable growth.</p>
          <div className='mt-4'>
            <Link to='/signup'><Button>Start ShowUp now</Button></Link>
          </div>
        </footer>
      </div>
    </div>
  )
}
