import { fetchBusById } from './fleet'

const PRICE_PER_KM = 2.5
const BASE_PRICE = 50
const PRICE_PER_HOUR = 30

export async function calculatePrice(params: {
  origin: string
  destination: string
  waypoints: string[]
  busId?: string
}): Promise<{ distance: number; duration: number; price: number }> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

  const response = await fetch(`${supabaseUrl}/functions/v1/calculate-route`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${supabaseAnonKey}`
    },
    body: JSON.stringify(params)
  })

  if (!response.ok) {
    throw new Error('Failed to calculate route')
  }

  const data = await response.json()

  let pricePerKm = PRICE_PER_KM
  let basePrice = BASE_PRICE
  let pricePerHour = PRICE_PER_HOUR

  if (params.busId) {
    const bus = await fetchBusById(params.busId)
    if (bus) {
      pricePerKm = bus.per_km_rate
      pricePerHour = bus.hourly_rate
      basePrice = bus.daily_rate / 24
    }
  }

  const price = basePrice + (data.distance * pricePerKm) + (data.duration * pricePerHour)

  return {
    distance: data.distance,
    duration: data.duration,
    price: Math.round(price * 100) / 100
  }
}