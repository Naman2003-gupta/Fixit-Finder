import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// This runs for every request
export function proxy(request: NextRequest) {
  // For now, just allow all requests
  // We'll add authentication logic later
  return NextResponse.next();
}

// Optional: Configure which routes the proxy runs on
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};