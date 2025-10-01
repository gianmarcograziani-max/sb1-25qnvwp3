# Bus Rental Booking Page - Setup Instructions

## What's Included

Your booking page has been created with:
- A booking form for customers to enter trip details
- Support for one-way and round-trip bookings
- Intermediate stops functionality
- Google Maps integration for route visualization
- Automatic distance and price calculation
- Supabase database for storing bookings

## Required: Google Maps API Key

To enable the map and route calculation features, you need to add your Google Maps API key:

### 1. Get a Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable these APIs:
   - Maps JavaScript API
   - Distance Matrix API
4. Create credentials (API Key)
5. Restrict your API key to your domain for security

### 2. Add API Key to Environment Variables

Add this line to your `.env` file:

```
VITE_GOOGLE_MAPS_API_KEY=your_api_key_here
```

### 3. Add Google Maps Script to HTML

Add this script tag to your `index.html` file in the `<head>` section:

```html
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY&callback=initMap&libraries=places" async defer></script>
```

Replace `YOUR_API_KEY` with your actual Google Maps API key.

## Pricing Configuration

The pricing is calculated using these values (in `src/pricing.ts`):

- Base price: €50
- Price per kilometer: €2.50
- Price per hour: €30

You can modify these values to match your business rates.

## Database

The `bookings` table has been created with these fields:
- Trip details (type, locations, dates, times)
- Customer information (name, email, phone)
- Calculated values (distance, duration, price)
- Status tracking (pending, confirmed, cancelled)

## WordPress Integration

To embed this booking page in your WordPress site:

1. **Option A: iFrame**
   - Host this application on a subdomain
   - Embed it using an iframe in your WordPress page

2. **Option B: Direct Integration**
   - Copy the built files from `dist/` folder
   - Upload to your WordPress theme or use a custom page template
   - Ensure the environment variables are properly configured

## Running the Application

Development mode:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```
