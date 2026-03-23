import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Pencil, Plus, Trash } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/hooks/useAuth'
import { useBusiness } from '@/hooks/useBusiness'
import { useSequences } from '@/hooks/useSequences'
import type { SequenceStep } from '@/types'

const defaultTemplates = [
  { name: 'Standard', steps: [{ channel: 'sms', offset_hours: 24, template: 'Hi {client_name}, reminder for {service} at {time}. Reply YES to confirm.' }, { channel: 'email', offset_hours: 3, template: 'Quick reminder: your {service} appointment is at {time}.' }] },
  { name: 'Aggressive', steps: [{ channel: 'sms', offset_hours: 48, template: 'Heads up {client_name}, you are booked for {service} at {time}.' }, { channel: 'sms', offset_hours: 24, template: 'Reminder: {service} is tomorrow at {time}. Reply YES to confirm.' }, { channel: 'voice', offset_hours: 2, template: 'This is {business_name}. Reminder that your {service} starts at {time}.' }] },
  { name: 'Gentle', steps: [{ channel: 'email', offset_hours: 24, template: 'Friendly reminder from {business_name}: your {service} is scheduled at {time}.' }] },
]

export default function SequencesPage() {
  const { user } = useAuth()
  const { business } = useBusiness(user?.id)
  const { sequences, createSequence, updateSequence, deleteSequence } = useSequences(business.data?.id)

  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [steps, setSteps] = useState<SequenceStep[]>([{ channel: 'sms', offset_hours: 24, template: 'Hi {client_name}, reminder for {service} at {time}.' }])

  const canSave = useMemo(() => name.trim().length > 0 && steps.length > 0, [name, steps.length])

  const applyTemplate = (index: number) => {
    const template = defaultTemplates[index]
    setName(template.name)
    setSteps(template.steps as SequenceStep[])
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='text-2xl font-bold'>Reminder sequences</h1>
        <Button onClick={() => { setEditingId(null); setName(''); setOpen(true) }}>Create sequence</Button>
      </div>

      <div className='grid gap-3 md:grid-cols-3'>
        {defaultTemplates.map((template, index) => (
          <Card key={template.name} className='space-y-2'>
            <p className='font-semibold'>{template.name}</p>
            <p className='text-xs text-slate-500'>{template.steps.length} steps</p>
            <Button className='bg-slate-700 hover:bg-slate-600' onClick={() => { applyTemplate(index); setOpen(true) }}>Use template</Button>
          </Card>
        ))}
      </div>

      <div className='space-y-3'>
        {(sequences.data ?? []).map((sequence) => (
          <Card key={sequence.id} className='flex items-center justify-between'>
            <div>
              <p className='font-semibold'>{sequence.name}</p>
              <p className='text-sm text-slate-500'>{sequence.steps?.length ?? 0} steps</p>
            </div>
            <div className='flex gap-2'>
              <Button className='bg-slate-700 hover:bg-slate-600' onClick={() => { setEditingId(sequence.id); setName(sequence.name); setSteps(sequence.steps ?? []); setOpen(true) }}><Pencil className='h-4 w-4' /></Button>
              <Button className='bg-red-600 hover:bg-red-500' onClick={() => deleteSequence.mutate(sequence.id)}><Trash className='h-4 w-4' /></Button>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={open}>
        <div className='space-y-3'>
          <h2 className='text-xl font-semibold'>{editingId ? 'Edit sequence' : 'Create sequence'}</h2>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder='Sequence name' />

          {steps.map((step, index) => (
            <Card key={`step-${index}`} className='space-y-2 border-dashed'>
              <div className='grid gap-2 md:grid-cols-3'>
                <Select value={step.channel} onChange={(e) => setSteps((prev) => prev.map((item, i) => i === index ? { ...item, channel: e.target.value as any } : item))}>
                  <option value='sms'>SMS</option><option value='email'>Email</option><option value='voice'>Voice</option>
                </Select>
                <Input type='number' value={step.offset_hours} onChange={(e) => setSteps((prev) => prev.map((item, i) => i === index ? { ...item, offset_hours: Number(e.target.value) } : item))} placeholder='Hours before' />
                <div className='flex gap-1'>
                  <Button className='bg-slate-700 hover:bg-slate-600' onClick={() => setSteps((prev) => prev.map((item, i) => i === index - 1 ? prev[index] : i === index ? prev[index - 1] : item))} disabled={index === 0}><ArrowUp className='h-4 w-4' /></Button>
                  <Button className='bg-slate-700 hover:bg-slate-600' onClick={() => setSteps((prev) => prev.map((item, i) => i === index + 1 ? prev[index] : i === index ? prev[index + 1] : item))} disabled={index === steps.length - 1}><ArrowDown className='h-4 w-4' /></Button>
                  <Button className='bg-red-600 hover:bg-red-500' onClick={() => setSteps((prev) => prev.filter((_, i) => i !== index))} disabled={steps.length === 1}><Trash className='h-4 w-4' /></Button>
                </div>
              </div>
              <Textarea value={step.template} onChange={(e) => setSteps((prev) => prev.map((item, i) => i === index ? { ...item, template: e.target.value } : item))} rows={4} />
              <div className='flex flex-wrap gap-1 text-xs'>
                {['{client_name}', '{service}', '{time}', '{business_name}'].map((token) => (
                  <button key={token} className='rounded bg-slate-100 px-2 py-1 dark:bg-slate-800' onClick={() => setSteps((prev) => prev.map((item, i) => i === index ? { ...item, template: `${item.template} ${token}`.trim() } : item))}>{token}</button>
                ))}
              </div>
            </Card>
          ))}

          <div className='flex gap-2'>
            <Button className='bg-slate-700 hover:bg-slate-600' onClick={() => setSteps((prev) => [...prev, { channel: 'sms', offset_hours: 1, template: 'Reminder: your {service} starts at {time}.' }])}><Plus className='mr-1 h-4 w-4' />Add step</Button>
            <Button disabled={!canSave} onClick={() => editingId ? updateSequence.mutate({ id: editingId, name, steps }) : createSequence.mutate({ name, steps })}>Save sequence</Button>
            <Button className='bg-slate-500 hover:bg-slate-600' onClick={() => setOpen(false)}>Close</Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
