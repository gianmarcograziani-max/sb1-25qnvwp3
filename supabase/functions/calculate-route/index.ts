import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface RouteRequest {
  origin: string;
  destination: string;
  waypoints: string[];
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { origin, destination, waypoints }: RouteRequest = await req.json();

    if (!origin || !destination) {
      return new Response(
        JSON.stringify({ error: "Origin and destination are required" }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const googleApiKey = Deno.env.get("GOOGLE_MAPS_API_KEY");
    
    if (!googleApiKey) {
      return new Response(
        JSON.stringify({ error: "Google Maps API key not configured" }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    let url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(origin)}&destinations=${encodeURIComponent(destination)}&key=${googleApiKey}`;

    if (waypoints && waypoints.length > 0) {
      const waypointsParam = waypoints.join('|');
      url += `&waypoints=${encodeURIComponent(waypointsParam)}`;
    }

    const response = await fetch(url);
    const data = await response.json();

    if (data.status !== "OK" || !data.rows || !data.rows[0] || !data.rows[0].elements || !data.rows[0].elements[0]) {
      return new Response(
        JSON.stringify({ error: "Unable to calculate route", details: data }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const element = data.rows[0].elements[0];

    if (element.status !== "OK") {
      return new Response(
        JSON.stringify({ error: "Route not found", details: element }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const distanceInMeters = element.distance.value;
    const durationInSeconds = element.duration.value;

    const distanceInKm = distanceInMeters / 1000;
    const durationInHours = durationInSeconds / 3600;

    const result = {
      distance: Math.round(distanceInKm * 100) / 100,
      duration: Math.round(durationInHours * 100) / 100,
    };

    return new Response(
      JSON.stringify(result),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error", message: error.message }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});