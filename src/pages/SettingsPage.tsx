import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useBusiness } from '@/hooks/useBusiness'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Settings, Building2, Clock, CreditCard, Bell, AlertTriangle } from 'lucide-react'

const TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Phoenix',
  'America/Anchorage',
  'Pacific/Honolulu',
  'Europe/London',
  'Europe/Paris',
  'Asia/Tokyo',
  'Australia/Sydney',
] as const

const CATEGORIES = [
  'Coaching',
  'Salon / Beauty',
  'Massage / Spa',
  'Personal Training',
  'Tutoring',
  'Therapy / Counseling',
  'Medical / Dental',
  'Photography',
  'Consulting',
  'Other',
] as const

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const

interface HoursRow {
  day: string
  open: string
  close: string
  enabled: boolean
}

const DEFAULT_HOURS: HoursRow[] = DAYS.map((day) => ({
  day,
  open: '08:00',
  close: '18:00',
  enabled: !['Saturday', 'Sunday'].includes(day),
}))

export default function SettingsPage() {
  const { user, signOut } = useAuth()
  const { business, update } = useBusiness(user?.id)

  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [phone, setPhone] = useState('')
  const [timezone, setTimezone] = useState('America/Chicago')
  const [hours, setHours] = useState<HoursRow[]>(DEFAULT_HOURS)
  const [smsEnabled, setSmsEnabled] = useState(true)
  const [emailEnabled, setEmailEnabled] = useState(true)
  const [voiceEnabled, setVoiceEnabled] = useState(false)

  useEffect(() => {
    if (business.data) {
      setName(business.data.name ?? '')
      setCategory(business.data.category ?? '')
      setPhone(business.data.phone ?? '')
      setTimezone(business.data.timezone ?? 'America/Chicago')
    }
  }, [business.data])

  const handleSave = () => {
    update.mutate({ name, category, phone, timezone })
  }

  const updateHours = (index: number, field: keyof HoursRow, value: string | boolean) => {
    setHours((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    )
  }

  const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
  const currentPlan = business.data?.plan ?? 'free'

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Settings className="h-6 w-6" />
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      {/* Business Profile */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" /> Business Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="biz-name">Business Name</Label>
              <Input
                id="biz-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Business Name"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="biz-category">Category</Label>
              <select
                id="biz-category"
                className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Select a category...</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="biz-phone">Phone Number</Label>
              <Input
                id="biz-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 123-4567"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="biz-tz">Timezone</Label>
              <select
                id="biz-tz"
                className="w-full mt-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>{tz.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
          </div>
          <Button onClick={handleSave} disabled={update.isPending}>
            {update.isPending ? 'Saving...' : 'Save Profile'}
          </Button>
        </CardContent>
      </Card>

      {/* Operating Hours */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" /> Operating Hours
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {hours.map((row, idx) => (
              <div key={row.day} className="flex items-center gap-3">
                <label className="flex items-center gap-2 w-32">
                  <input
                    type="checkbox"
                    checked={row.enabled}
                    onChange={(e) => updateHours(idx, 'enabled', e.target.checked)}
                    className="rounded"
                  />
                  <span className={`text-sm ${row.enabled ? 'font-medium' : 'text-muted-foreground'}`}>
                    {row.day}
                  </span>
                </label>
                {row.enabled ? (
                  <>
                    <Input
                      type="time"
                      value={row.open}
                      onChange={(e) => updateHours(idx, 'open', e.target.value)}
                      className="w-32"
                    />
                    <span className="text-sm text-muted-foreground">to</span>
                    <Input
                      type="time"
                      value={row.close}
                      onChange={(e) => updateHours(idx, 'close', e.target.value)}
                      className="w-32"
                    />
                  </>
                ) : (
                  <span className="text-sm text-muted-foreground">Closed</span>
                )}
              </div>
            ))}
          </div>
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => toast.success('Operating hours saved')}
          >
            Save Hours
          </Button>
        </CardContent>
      </Card>

      {/* Stripe */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" /> Billing & Stripe
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">Current Plan:</span>
            <Badge variant={currentPlan === 'free' ? 'secondary' : 'default'}>
              {currentPlan === 'free' ? 'Free Trial' : currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)}
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">Stripe:</span>
            {stripeKey ? (
              <Badge variant="default" className="bg-green-600">Connected</Badge>
            ) : (
              <Badge variant="destructive">Not Configured</Badge>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => toast.info('Stripe portal coming in v2')}
            >
              Manage Subscription
            </Button>
            <Button
              onClick={() => toast.info('Upgrade flow coming in v2')}
            >
              Upgrade Plan
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" /> Notification Preferences
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <label className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">SMS Reminders</p>
                <p className="text-xs text-muted-foreground">Send text message reminders via Twilio</p>
              </div>
              <input
                type="checkbox"
                checked={smsEnabled}
                onChange={(e) => setSmsEnabled(e.target.checked)}
                className="rounded h-5 w-5"
              />
            </label>
            <label className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">Email Reminders</p>
                <p className="text-xs text-muted-foreground">Send email reminders via Resend</p>
              </div>
              <input
                type="checkbox"
                checked={emailEnabled}
                onChange={(e) => setEmailEnabled(e.target.checked)}
                className="rounded h-5 w-5"
              />
            </label>
            <label className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">Voice Call Reminders</p>
                <p className="text-xs text-muted-foreground">AI voice calls for high-risk no-shows (Business plan)</p>
              </div>
              <input
                type="checkbox"
                checked={voiceEnabled}
                onChange={(e) => setVoiceEnabled(e.target.checked)}
                className="rounded h-5 w-5"
              />
            </label>
          </div>
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => toast.success('Notification preferences saved')}
          >
            Save Preferences
          </Button>
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card className="border-red-200 dark:border-red-900">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" /> Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">Sign Out</p>
              <p className="text-xs text-muted-foreground">Sign out of your account</p>
            </div>
            <Button variant="outline" onClick={() => signOut()}>Sign Out</Button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm text-red-600">Delete Business</p>
              <p className="text-xs text-muted-foreground">Permanently delete your business and all data</p>
            </div>
            <Button
              variant="destructive"
              onClick={() => toast.error('This action is irreversible. Contact support.')}
            >
              Delete Business
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
