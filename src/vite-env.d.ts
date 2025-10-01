/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_SUPABASE_ANON_KEY: string
  readonly VITE_GOOGLE_MAPS_API_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare namespace google.maps {
  class Map {
    constructor(mapDiv: Element, opts?: any)
  }

  class DirectionsService {
    route(request: any, callback: (result: any, status: string) => void): void
  }

  class DirectionsRenderer {
    constructor(opts?: any)
    setDirections(result: any): void
  }

  enum TravelMode {
    DRIVING = 'DRIVING'
  }

  namespace places {
    class Autocomplete {
      constructor(input: HTMLInputElement, opts?: any)
    }
  }
}
