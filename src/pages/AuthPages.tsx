import { FormEvent, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useNavigate } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

export function LoginPage() {
  const nav = useNavigate(); const [email,setEmail]=useState(''); const [password,setPassword]=useState('')
  const submit = async (e: FormEvent) => { e.preventDefault(); const { error } = await supabase.auth.signInWithPassword({ email, password }); if (error) return toast.error(error.message); toast.success('Welcome back'); nav('/dashboard') }
  const google = async () => { const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' }); if (error) toast.error(error.message) }
  return <div className='grid min-h-screen place-items-center p-4'><Card className='w-full max-w-md'><h1 className='mb-4 text-2xl font-bold'>Login</h1><form onSubmit={submit} className='space-y-3'><Input placeholder='Email' value={email} onChange={e=>setEmail(e.target.value)} /><Input type='password' placeholder='Password' value={password} onChange={e=>setPassword(e.target.value)} /><Button className='w-full' type='submit'>Login</Button><Button className='w-full bg-white text-slate-900 border' type='button' onClick={google}>Continue with Google</Button></form></Card></div>
}

export function SignupPage() {
  const nav = useNavigate(); const [email,setEmail]=useState(''); const [password,setPassword]=useState('')
  const submit = async (e: FormEvent) => { e.preventDefault(); const { error } = await supabase.auth.signUp({ email, password }); if (error) return toast.error(error.message); toast.success('Account created'); nav('/dashboard') }
  const google = async () => { const { error } = await supabase.auth.signInWithOAuth({ provider: 'google' }); if (error) toast.error(error.message) }
  return <div className='grid min-h-screen place-items-center p-4'><Card className='w-full max-w-md'><h1 className='mb-4 text-2xl font-bold'>Sign up</h1><form onSubmit={submit} className='space-y-3'><Input placeholder='Email' value={email} onChange={e=>setEmail(e.target.value)} /><Input type='password' placeholder='Password' value={password} onChange={e=>setPassword(e.target.value)} /><Button className='w-full' type='submit'>Create account</Button><Button className='w-full bg-white text-slate-900 border' type='button' onClick={google}>Sign up with Google</Button></form></Card></div>
}
