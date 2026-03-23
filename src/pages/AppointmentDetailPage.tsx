import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Dialog } from '@/components/ui/dialog'
import { ReminderTimeline } from '@/components/ReminderTimeline'
import { useAppointmentById, useAppointments } from '@/hooks/useAppointments'
import { useReminders } from '@/hooks/useReminders'

export default function AppointmentDetailPage() {
  const { id } = useParams()
  const appointmentQuery = useAppointmentById(id)
  const appointment = appointmentQuery.data
  const { updateStatus, updateAppointment } = useAppointments(appointment?.business_id)
  const reminders = useReminders(id)

  const [cancelOpen, setCancelOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [editForm, setEditForm] = useState({ service_type: '', start_time: '', end_time: '', status: 'scheduled' })

  if (!appointment) return null

  return (
    <div className='space-y-6'>
      <Card className='space-y-2'>
        <h1 className='text-2xl font-bold'>Appointment details</h1>
        <p><span className='font-semibold'>Client:</span> {appointment.client?.name ?? 'Unknown'}</p>
        <p><span className='font-semibold'>Service:</span> {appointment.service_type}</p>
        <p><span className='font-semibold'>Date/time:</span> {new Date(appointment.start_time).toLocaleString()}</p>
        <p><span className='font-semibold'>Status:</span> {appointment.status}</p>
      </Card>

      <Card>
        <h2 className='mb-3 text-lg font-semibold'>Reminder timeline</h2>
        <ReminderTimeline reminders={reminders.data ?? []} />
      </Card>

      <Card className='space-y-3'>
        <h2 className='text-lg font-semibold'>Actions</h2>
        <div className='flex flex-wrap gap-2'>
          <Button onClick={() => updateStatus.mutate({ id: appointment.id, status: 'completed' })}>Mark completed</Button>
          <Button className='bg-amber-600 hover:bg-amber-500' onClick={() => updateStatus.mutate({ id: appointment.id, status: 'no-show' })}>Mark no-show</Button>
          <Button className='bg-red-600 hover:bg-red-500' onClick={() => setCancelOpen(true)}>Cancel appointment</Button>
          <Button className='bg-slate-700 hover:bg-slate-600' onClick={() => { setEditOpen(true); setEditForm({ service_type: appointment.service_type, start_time: appointment.start_time.slice(0, 16), end_time: appointment.end_time.slice(0, 16), status: appointment.status }) }}>Edit appointment</Button>
        </div>
      </Card>

      <Dialog open={cancelOpen}>
        <div className='space-y-3'>
          <h3 className='text-lg font-semibold'>Cancel appointment</h3>
          <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder='Reason for cancellation' />
          <div className='flex gap-2'>
            <Button className='bg-red-600 hover:bg-red-500' onClick={() => { updateStatus.mutate({ id: appointment.id, status: 'cancelled', cancellation_reason: reason }); setCancelOpen(false) }}>Confirm cancellation</Button>
            <Button className='bg-slate-500 hover:bg-slate-600' onClick={() => setCancelOpen(false)}>Close</Button>
          </div>
        </div>
      </Dialog>

      <Dialog open={editOpen}>
        <div className='space-y-3'>
          <h3 className='text-lg font-semibold'>Edit appointment</h3>
          <Input value={editForm.service_type} onChange={(e) => setEditForm((s) => ({ ...s, service_type: e.target.value }))} />
          <Input type='datetime-local' value={editForm.start_time} onChange={(e) => setEditForm((s) => ({ ...s, start_time: e.target.value }))} />
          <Input type='datetime-local' value={editForm.end_time} onChange={(e) => setEditForm((s) => ({ ...s, end_time: e.target.value }))} />
          <Select value={editForm.status} onChange={(e) => setEditForm((s) => ({ ...s, status: e.target.value }))}>
            <option value='scheduled'>scheduled</option><option value='confirmed'>confirmed</option><option value='completed'>completed</option><option value='no-show'>no-show</option><option value='cancelled'>cancelled</option>
          </Select>
          <div className='flex gap-2'>
            <Button onClick={() => { updateAppointment.mutate({ id: appointment.id, ...editForm, start_time: new Date(editForm.start_time).toISOString(), end_time: new Date(editForm.end_time).toISOString() }); setEditOpen(false) }}>Save changes</Button>
            <Button className='bg-slate-500 hover:bg-slate-600' onClick={() => setEditOpen(false)}>Close</Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
