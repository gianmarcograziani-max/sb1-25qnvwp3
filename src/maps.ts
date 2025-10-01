let map: google.maps.Map | null = null
let directionsService: google.maps.DirectionsService | null = null
let directionsRenderer: google.maps.DirectionsRenderer | null = null

export function initializeMap() {
  const mapElement = document.getElementById('map')
  if (!mapElement) return

  if (typeof google === 'undefined') {
    console.error('Google Maps API not loaded')
    return
  }

  map = new google.maps.Map(mapElement, {
    center: { lat: 41.9028, lng: 12.4964 },
    zoom: 6,
    styles: [
      {
        featureType: 'poi',
        stylers: [{ visibility: 'off' }]
      }
    ]
  })

  directionsService = new google.maps.DirectionsService()
  directionsRenderer = new google.maps.DirectionsRenderer({
    map: map,
    suppressMarkers: false
  })
}

export async function updateRoute(params: {
  origin: string
  destination: string
  waypoints: string[]
}): Promise<void> {
  if (!map) {
    initializeMap()
  }

  if (!directionsService || !directionsRenderer) {
    throw new Error('Google Maps not initialized')
  }

  const waypoints = params.waypoints.map(location => ({
    location,
    stopover: true
  }))

  return new Promise((resolve, reject) => {
    directionsService!.route(
      {
        origin: params.origin,
        destination: params.destination,
        waypoints: waypoints,
        travelMode: google.maps.TravelMode.DRIVING
      },
      (result, status) => {
        if (status === 'OK' && result) {
          directionsRenderer!.setDirections(result)

          const mapNotice = document.querySelector('.map-notice') as HTMLElement
          if (mapNotice) {
            mapNotice.style.display = 'none'
          }

          resolve()
        } else {
          reject(new Error(`Directions request failed: ${status}`))
        }
      }
    )
  })
}

if (typeof window !== 'undefined') {
  (window as any).initMap = initializeMap
}