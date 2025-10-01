let autocompleteInstances: google.maps.places.Autocomplete[] = []

export function initializeAutocomplete() {
  if (typeof google === 'undefined' || !google.maps || !google.maps.places) {
    console.error('Google Maps Places API not loaded')
    return
  }

  const pickupInput = document.getElementById('pickupLocation') as HTMLInputElement
  const dropoffInput = document.getElementById('dropoffLocation') as HTMLInputElement

  if (pickupInput && dropoffInput) {
    const pickupAutocomplete = new google.maps.places.Autocomplete(pickupInput, {
      types: ['address']
    })

    const dropoffAutocomplete = new google.maps.places.Autocomplete(dropoffInput, {
      types: ['address']
    })

    autocompleteInstances = [pickupAutocomplete, dropoffAutocomplete]
  }
}

export function addAutocompleteToStop(inputElement: HTMLInputElement) {
  if (typeof google === 'undefined' || !google.maps || !google.maps.places) {
    console.error('Google Maps Places API not loaded')
    return
  }

  const autocomplete = new google.maps.places.Autocomplete(inputElement, {
    types: ['address']
  })

  autocompleteInstances.push(autocomplete)
}