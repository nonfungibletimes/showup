export type RiskScore = 'low' | 'medium' | 'high'
export type AppointmentStatus = 'scheduled' | 'confirmed' | 'no-show' | 'cancelled' | 'completed'

export interface Business { id: string; name: string; category: string | null; timezone: string; phone: string | null; plan: string }
export interface Client { id: string; business_id: string; name: string; email: string | null; phone: string | null; show_rate: number; risk_score: RiskScore; total_appointments: number; no_shows: number; notes: string | null }
export interface SequenceStep { channel: 'sms' | 'email' | 'voice'; offset_hours: number; template: string }
export interface ReminderSequence { id: string; business_id: string; name: string; steps: SequenceStep[] }
export interface Appointment { id: string; business_id: string; client_id: string; service_type: string; start_time: string; end_time: string; status: AppointmentStatus; reminder_sequence_id: string | null; cancellation_reason: string | null; client?: Client }
export interface Reminder { id: string; appointment_id: string; sequence_step: number; channel: string; scheduled_at: string; sent_at: string | null; response: string | null; status: string }
export interface WaitlistEntry { id: string; business_id: string; client_id: string; service_type: string; preferred_times: string[]; priority: number; created_at: string; client?: Client }
