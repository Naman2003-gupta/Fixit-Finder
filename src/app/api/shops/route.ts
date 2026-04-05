// app/api/shops/route.ts
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');

  if (!lat || !lng) {
    return NextResponse.json(
      { error: 'Latitude and longitude required' },
      { status: 400 }
    );
  }

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const radius = 5000; // 5km radius

  try {
    // Search for repair shops
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&type=store&keyword=phone%20repair|laptop%20repair&key=${apiKey}`
    );

    const data = await response.json();

    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      throw new Error(data.error_message || 'Places API error');
    }

    // Get additional details for each place
    const shopsWithDetails = await Promise.all(
      (data.results || []).slice(0, 10).map(async (place: any) => {
        const detailsResponse = await fetch(
          `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=name,formatted_address,formatted_phone_number,opening_hours,rating,reviews,photos,website&key=${apiKey}`
        );
        const details = await detailsResponse.json();
        const placeDetails = details.result || {};

        return {
          id: place.place_id,
          name: place.name,
          address: place.vicinity || placeDetails.formatted_address,
          location: {
            lat: place.geometry.location.lat,
            lng: place.geometry.location.lng,
          },
          rating: place.rating || 0,
          reviewCount: place.user_ratings_total || 0,
          phone: placeDetails.formatted_phone_number || '',
          hours: placeDetails.opening_hours?.weekday_text || [],
          isOpen: placeDetails.opening_hours?.open_now || false,
          website: placeDetails.website || '',
          photoRef: place.photos?.[0]?.photo_reference,
          priceLevel: place.price_level,
          distance: calculateDistance(
            parseFloat(lat),
            parseFloat(lng),
            place.geometry.location.lat,
            place.geometry.location.lng
          ),
        };
      })
    );

    return NextResponse.json({ shops: shopsWithDetails });
  } catch (error) {
    console.error('Error fetching shops:', error);
    return NextResponse.json(
      { error: 'Failed to fetch repair shops' },
      { status: 500 }
    );
  }
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}