import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

export interface Bus {
  id: string
  name: string
  license_plate: string
  capacity: number
  type: 'standard' | 'luxury' | 'minibus' | 'coach'
  amenities: string[]
  year: number
  status: 'available' | 'maintenance' | 'in_use' | 'retired'
  daily_rate: number
  hourly_rate: number
  per_km_rate: number
  image_url?: string
  created_at: string
  updated_at: string
}

export async function fetchBuses(): Promise<Bus[]> {
  const { data, error } = await supabase
    .from('buses')
    .select('*')
    .eq('status', 'available')
    .order('type', { ascending: true })

  if (error) throw error
  return data || []
}

export async function fetchBusById(busId: string): Promise<Bus | null> {
  const { data, error } = await supabase
    .from('buses')
    .select('*')
    .eq('id', busId)
    .maybeSingle()

  if (error) throw error
  return data
}

export async function addBus(bus: Omit<Bus, 'id' | 'created_at' | 'updated_at'>): Promise<void> {
  const { error } = await supabase.from('buses').insert(bus)
  if (error) throw error
}

export async function updateBus(busId: string, updates: Partial<Bus>): Promise<void> {
  const { error } = await supabase
    .from('buses')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', busId)

  if (error) throw error
}

export async function deleteBus(busId: string): Promise<void> {
  const { error } = await supabase.from('buses').delete().eq('id', busId)
  if (error) throw error
}
