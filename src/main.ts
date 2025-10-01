import './style.css'
import { initializeSupabase } from './supabase'
import { updateRoute, initializeMap } from './maps'
import { calculatePrice } from './pricing'
import { initializeAutocomplete, addAutocompleteToStop } from './autocomplete'
import { fetchBuses } from './fleet'

let stopCount = 0
let calculatedData: { distance: number; duration: number; price: number } | null = null

document.addEventListener('DOMContentLoaded', () => {
  initializeSupabase()
  setupEventListeners()
  loadBusFleet()

  if (typeof google !== 'undefined') {
    initializeAutocomplete()
    initializeMap()
  } else {
    window.addEventListener('load', () => {
      setTimeout(() => {
        initializeAutocomplete()
        initializeMap()
      }, 500)
    })
  }
})

function setupEventListeners() {
  const tripTypeRadios = document.querySelectorAll<HTMLInputElement>('input[name="tripType"]')
  const addStopBtn = document.getElementById('addStop') as HTMLButtonElement
  const calculateBtn = document.getElementById('calculateBtn') as HTMLButtonElement
  const bookingForm = document.getElementById('bookingForm') as HTMLFormElement

  tripTypeRadios.forEach(radio => {
    radio.addEventListener('change', handleTripTypeChange)
  })

  addStopBtn.addEventListener('click', addIntermediateStop)
  calculateBtn.addEventListener('click', handleCalculatePrice)
  bookingForm.addEventListener('submit', handleSubmitBooking)

  const locationInputs = [
    document.getElementById('pickupLocation'),
    document.getElementById('dropoffLocation')
  ]

  locationInputs.forEach(input => {
    input?.addEventListener('input', () => {
      calculatedData = null
      toggleSubmitButton()
      hidePrice()
    })
  })

  const busSelect = document.getElementById('busSelect')
  busSelect?.addEventListener('change', () => {
    calculatedData = null
    toggleSubmitButton()
    hidePrice()
  })
}

async function loadBusFleet() {
  try {
    const buses = await fetchBuses()
    const busSelect = document.getElementById('busSelect') as HTMLSelectElement

    busSelect.innerHTML = '<option value="">Select a bus (optional)</option>'

    buses.forEach(bus => {
      const option = document.createElement('option')
      option.value = bus.id
      option.textContent = `${bus.name} - ${bus.capacity} seats (${bus.type})`
      busSelect.appendChild(option)
    })
  } catch (error) {
    console.error('Error loading buses:', error)
  }
}

function handleTripTypeChange(e: Event) {
  const target = e.target as HTMLInputElement
  const roundTripFields = document.querySelector('.round-trip-fields') as HTMLElement

  if (target.value === 'round-trip') {
    roundTripFields.style.display = 'grid'
  } else {
    roundTripFields.style.display = 'none'
  }

  calculatedData = null
  toggleSubmitButton()
  hidePrice()
}

function addIntermediateStop() {
  const container = document.getElementById('intermediateStops')!
  const stopDiv = document.createElement('div')
  stopDiv.className = 'intermediate-stop'
  stopDiv.innerHTML = `
    <input
      type="text"
      class="stop-input"
      placeholder="Enter intermediate stop ${stopCount + 1}"
      data-stop-index="${stopCount}"
    >
    <button type="button" class="btn-remove" data-stop-index="${stopCount}">×</button>
  `

  container.appendChild(stopDiv)

  const removeBtn = stopDiv.querySelector('.btn-remove')
  removeBtn?.addEventListener('click', (e) => {
    const btn = e.target as HTMLButtonElement
    const index = btn.getAttribute('data-stop-index')
    const stopToRemove = document.querySelector(`[data-stop-index="${index}"]`)?.parentElement
    stopToRemove?.remove()
    calculatedData = null
    toggleSubmitButton()
    hidePrice()
  })

  const input = stopDiv.querySelector('.stop-input') as HTMLInputElement
  input?.addEventListener('input', () => {
    calculatedData = null
    toggleSubmitButton()
    hidePrice()
  })

  if (input && typeof google !== 'undefined') {
    addAutocompleteToStop(input)
  }

  stopCount++
}

async function handleCalculatePrice() {
  const pickupLocation = (document.getElementById('pickupLocation') as HTMLInputElement).value
  const dropoffLocation = (document.getElementById('dropoffLocation') as HTMLInputElement).value

  if (!pickupLocation || !dropoffLocation) {
    alert('Please enter pickup and drop-off locations')
    return
  }

  const intermediateStops = Array.from(
    document.querySelectorAll<HTMLInputElement>('.stop-input')
  )
    .map(input => input.value)
    .filter(val => val.trim() !== '')

  const busSelect = document.getElementById('busSelect') as HTMLSelectElement
  const selectedBusId = busSelect.value

  const calculateBtn = document.getElementById('calculateBtn') as HTMLButtonElement
  calculateBtn.disabled = true
  calculateBtn.textContent = 'Calculating...'

  try {
    const result = await calculatePrice({
      origin: pickupLocation,
      destination: dropoffLocation,
      waypoints: intermediateStops,
      busId: selectedBusId || undefined
    })

    calculatedData = result

    document.getElementById('distanceValue')!.textContent = `${result.distance.toFixed(2)} km`
    document.getElementById('durationValue')!.textContent = `${result.duration.toFixed(2)} hours`
    document.getElementById('priceValue')!.textContent = `€${result.price.toFixed(2)}`

    const priceDisplay = document.getElementById('priceDisplay')!
    priceDisplay.style.display = 'block'

    await updateRoute({
      origin: pickupLocation,
      destination: dropoffLocation,
      waypoints: intermediateStops
    })

    toggleSubmitButton()
  } catch (error) {
    console.error('Error calculating price:', error)
    alert('Error calculating price. Please check your locations and try again.')
  } finally {
    calculateBtn.disabled = false
    calculateBtn.textContent = 'Calculate Price'
  }
}

function hidePrice() {
  const priceDisplay = document.getElementById('priceDisplay')!
  priceDisplay.style.display = 'none'
}

function toggleSubmitButton() {
  const submitBtn = document.querySelector('button[type="submit"]') as HTMLButtonElement
  submitBtn.disabled = !calculatedData
}

async function handleSubmitBooking(e: Event) {
  e.preventDefault()

  if (!calculatedData) {
    alert('Please calculate the price first')
    return
  }

  const formData = getFormData()
  const submitBtn = e.target as HTMLFormElement
  const submitButton = submitBtn.querySelector('button[type="submit"]') as HTMLButtonElement

  submitButton.disabled = true
  submitButton.textContent = 'Submitting...'

  try {
    const { createClient } = await import('@supabase/supabase-js')
    const supabase = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY
    )

    const intermediateStops = Array.from(
      document.querySelectorAll<HTMLInputElement>('.stop-input')
    )
      .map(input => input.value)
      .filter(val => val.trim() !== '')

    const busSelect = document.getElementById('busSelect') as HTMLSelectElement
    const selectedBusId = busSelect.value || null

    const { error } = await supabase.from('bookings').insert({
      trip_type: formData.tripType,
      pickup_location: formData.pickupLocation,
      pickup_date: formData.pickupDate,
      pickup_time: formData.pickupTime,
      dropoff_location: formData.dropoffLocation,
      dropoff_date: formData.dropoffDate || null,
      dropoff_time: formData.dropoffTime || null,
      intermediate_stops: intermediateStops,
      distance_km: calculatedData.distance,
      duration_hours: calculatedData.duration,
      price: calculatedData.price,
      customer_name: formData.customerName,
      customer_email: formData.customerEmail,
      customer_phone: formData.customerPhone,
      notes: formData.notes || '',
      status: 'pending',
      bus_id: selectedBusId
    })

    if (error) throw error

    alert('Booking submitted successfully! We will contact you shortly.')
    window.location.reload()
  } catch (error) {
    console.error('Error submitting booking:', error)
    alert('Error submitting booking. Please try again.')
    submitButton.disabled = false
    submitButton.textContent = 'Submit Booking'
  }
}

function getFormData() {
  const tripType = (document.querySelector('input[name="tripType"]:checked') as HTMLInputElement).value
  const pickupLocation = (document.getElementById('pickupLocation') as HTMLInputElement).value
  const pickupDate = (document.getElementById('pickupDate') as HTMLInputElement).value
  const pickupTime = (document.getElementById('pickupTime') as HTMLInputElement).value
  const dropoffLocation = (document.getElementById('dropoffLocation') as HTMLInputElement).value
  const dropoffDate = (document.getElementById('dropoffDate') as HTMLInputElement).value
  const dropoffTime = (document.getElementById('dropoffTime') as HTMLInputElement).value
  const customerName = (document.getElementById('customerName') as HTMLInputElement).value
  const customerEmail = (document.getElementById('customerEmail') as HTMLInputElement).value
  const customerPhone = (document.getElementById('customerPhone') as HTMLInputElement).value
  const notes = (document.getElementById('notes') as HTMLTextAreaElement).value

  return {
    tripType,
    pickupLocation,
    pickupDate,
    pickupTime,
    dropoffLocation,
    dropoffDate,
    dropoffTime,
    customerName,
    customerEmail,
    customerPhone,
    notes
  }
}