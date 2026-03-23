import { FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { toast } from 'sonner'

export default function SignupPage() {
  const navigate = useNavigate()
  const { signUp, signInWithGoogle } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!email.includes('@')) return toast.error('Please enter a valid email')
    if (password.length < 6) return toast.error('Password must be at least 6 characters')
    if (password !== confirmPassword) return toast.error('Passwords do not match')

    try {
      await signUp({ email, password })
      navigate('/dashboard')
    } catch {
      // handled by hook toasts
    }
  }

  return (
    <div className='grid min-h-screen place-items-center bg-slate-50 p-4 dark:bg-slate-950'>
      <Card className='w-full max-w-md space-y-4'>
        <div>
          <h1 className='text-2xl font-bold'>Create account</h1>
          <p className='text-sm text-slate-500'>Start reducing no-shows with smart reminders and waitlist automation.</p>
        </div>
        <form onSubmit={onSubmit} className='space-y-3'>
          <Input type='email' placeholder='Email' value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input type='password' placeholder='Password' value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Input
            type='password'
            placeholder='Confirm password'
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <Button className='w-full' type='submit'>Create account</Button>
          <Button
            className='w-full bg-white text-slate-900 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-100'
            type='button'
            onClick={() => signInWithGoogle()}
          >
            Sign up with Google
          </Button>
        </form>
        <p className='text-sm text-slate-500'>
          Already have an account? <Link to='/login' className='font-medium text-indigo-600'>Log in</Link>
        </p>
      </Card>
    </div>
  )
}
