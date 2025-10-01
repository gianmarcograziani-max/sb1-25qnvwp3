import './style.css'
import './fleet-styles.css'
import { initializeSupabase } from './supabase'
import { fetchBuses, addBus, updateBus, deleteBus, type Bus } from './fleet'
import { checkAuth, signOut } from './auth'

let currentBusId: string | null = null

document.addEventListener('DOMContentLoaded', async () => {
  initializeSupabase()

  const isAuthenticated = await checkAuth()
  if (!isAuthenticated) {
    window.location.href = '/login.html'
    return
  }

  loadFleet()
  setupEventListeners()
})

function setupEventListeners() {
  const addBusBtn = document.getElementById('addBusBtn')
  const closeModal = document.getElementById('closeModal')
  const cancelBtn = document.getElementById('cancelBtn')
  const busForm = document.getElementById('busForm') as HTMLFormElement
  const logoutBtn = document.getElementById('logoutBtn')

  addBusBtn?.addEventListener('click', openAddModal)
  closeModal?.addEventListener('click', closeModalHandler)
  cancelBtn?.addEventListener('click', closeModalHandler)
  busForm?.addEventListener('submit', handleSubmitBus)
  logoutBtn?.addEventListener('click', handleLogout)

  window.addEventListener('click', (e) => {
    const modal = document.getElementById('busModal')
    if (e.target === modal) {
      closeModalHandler()
    }
  })
}

async function loadFleet() {
  const fleetGrid = document.getElementById('fleetGrid')!

  try {
    const buses = await fetchBuses()

    if (buses.length === 0) {
      fleetGrid.innerHTML = '<div class="empty-state">No buses in your fleet yet. Add your first bus to get started!</div>'
      return
    }

    fleetGrid.innerHTML = buses.map(bus => createBusCard(bus)).join('')

    buses.forEach(bus => {
      const editBtn = document.getElementById(`edit-${bus.id}`)
      const deleteBtn = document.getElementById(`delete-${bus.id}`)

      editBtn?.addEventListener('click', () => openEditModal(bus))
      deleteBtn?.addEventListener('click', () => handleDeleteBus(bus.id))
    })
  } catch (error) {
    console.error('Error loading fleet:', error)
    fleetGrid.innerHTML = '<div class="error">Failed to load buses. Please try again.</div>'
  }
}

function createBusCard(bus: Bus): string {
  const amenityIcons = {
    wifi: '📶',
    ac: '❄️',
    restroom: '🚻',
    tv: '📺',
    usb_charging: '🔌',
    reclining_seats: '💺'
  }

  const amenitiesList = (bus.amenities as string[])
    .map(amenity => `<span class="amenity-tag">${amenityIcons[amenity as keyof typeof amenityIcons] || '✓'} ${amenity.replace('_', ' ')}</span>`)
    .join('')

  const statusClass = bus.status === 'available' ? 'status-available' :
                     bus.status === 'maintenance' ? 'status-maintenance' :
                     bus.status === 'in_use' ? 'status-in-use' : 'status-retired'

  return `
    <div class="bus-card">
      ${bus.image_url ? `<img src="${bus.image_url}" alt="${bus.name}" class="bus-image">` : '<div class="bus-image-placeholder">🚌</div>'}
      <div class="bus-details">
        <div class="bus-header">
          <h3>${bus.name}</h3>
          <span class="bus-status ${statusClass}">${bus.status}</span>
        </div>
        <p class="bus-info"><strong>License:</strong> ${bus.license_plate}</p>
        <p class="bus-info"><strong>Type:</strong> ${bus.type}</p>
        <p class="bus-info"><strong>Capacity:</strong> ${bus.capacity} seats</p>
        <p class="bus-info"><strong>Year:</strong> ${bus.year}</p>
        <div class="bus-rates">
          <div class="rate-item">
            <span class="rate-label">Daily</span>
            <span class="rate-value">€${bus.daily_rate}</span>
          </div>
          <div class="rate-item">
            <span class="rate-label">Hourly</span>
            <span class="rate-value">€${bus.hourly_rate}</span>
          </div>
          <div class="rate-item">
            <span class="rate-label">Per KM</span>
            <span class="rate-value">€${bus.per_km_rate}</span>
          </div>
        </div>
        ${amenitiesList ? `<div class="amenities">${amenitiesList}</div>` : ''}
        <div class="bus-actions">
          <button id="edit-${bus.id}" class="btn-edit">Edit</button>
          <button id="delete-${bus.id}" class="btn-delete">Delete</button>
        </div>
      </div>
    </div>
  `
}

function openAddModal() {
  currentBusId = null
  document.getElementById('modalTitle')!.textContent = 'Add New Bus'
  const form = document.getElementById('busForm') as HTMLFormElement
  form.reset()
  document.getElementById('busModal')!.style.display = 'flex'
}

function openEditModal(bus: Bus) {
  currentBusId = bus.id
  document.getElementById('modalTitle')!.textContent = 'Edit Bus'

  ;(document.getElementById('busName') as HTMLInputElement).value = bus.name
  ;(document.getElementById('licensePlate') as HTMLInputElement).value = bus.license_plate
  ;(document.getElementById('capacity') as HTMLInputElement).value = bus.capacity.toString()
  ;(document.getElementById('busType') as HTMLSelectElement).value = bus.type
  ;(document.getElementById('year') as HTMLInputElement).value = bus.year.toString()
  ;(document.getElementById('dailyRate') as HTMLInputElement).value = bus.daily_rate.toString()
  ;(document.getElementById('hourlyRate') as HTMLInputElement).value = bus.hourly_rate.toString()
  ;(document.getElementById('perKmRate') as HTMLInputElement).value = bus.per_km_rate.toString()
  ;(document.getElementById('busStatus') as HTMLSelectElement).value = bus.status
  ;(document.getElementById('imageUrl') as HTMLInputElement).value = bus.image_url || ''

  document.querySelectorAll<HTMLInputElement>('.amenity-checkbox').forEach(checkbox => {
    checkbox.checked = (bus.amenities as string[]).includes(checkbox.value)
  })

  document.getElementById('busModal')!.style.display = 'flex'
}

function closeModalHandler() {
  document.getElementById('busModal')!.style.display = 'none'
  currentBusId = null
}

async function handleSubmitBus(e: Event) {
  e.preventDefault()

  const amenities = Array.from(
    document.querySelectorAll<HTMLInputElement>('.amenity-checkbox:checked')
  ).map(cb => cb.value)

  const busData = {
    name: (document.getElementById('busName') as HTMLInputElement).value,
    license_plate: (document.getElementById('licensePlate') as HTMLInputElement).value,
    capacity: parseInt((document.getElementById('capacity') as HTMLInputElement).value),
    type: (document.getElementById('busType') as HTMLSelectElement).value as Bus['type'],
    year: parseInt((document.getElementById('year') as HTMLInputElement).value),
    daily_rate: parseFloat((document.getElementById('dailyRate') as HTMLInputElement).value),
    hourly_rate: parseFloat((document.getElementById('hourlyRate') as HTMLInputElement).value),
    per_km_rate: parseFloat((document.getElementById('perKmRate') as HTMLInputElement).value),
    status: (document.getElementById('busStatus') as HTMLSelectElement).value as Bus['status'],
    image_url: (document.getElementById('imageUrl') as HTMLInputElement).value || undefined,
    amenities
  }

  try {
    if (currentBusId) {
      await updateBus(currentBusId, busData)
      alert('Bus updated successfully!')
    } else {
      await addBus(busData)
      alert('Bus added successfully!')
    }

    closeModalHandler()
    await loadFleet()
  } catch (error) {
    console.error('Error saving bus:', error)
    alert('Error saving bus. Please try again.')
  }
}

async function handleDeleteBus(busId: string) {
  if (!confirm('Are you sure you want to delete this bus?')) {
    return
  }

  try {
    await deleteBus(busId)
    alert('Bus deleted successfully!')
    await loadFleet()
  } catch (error) {
    console.error('Error deleting bus:', error)
    alert('Error deleting bus. Please try again.')
  }
}

async function handleLogout() {
  try {
    await signOut()
    window.location.href = '/login.html'
  } catch (error) {
    console.error('Logout error:', error)
    alert('Error logging out. Please try again.')
  }
}
