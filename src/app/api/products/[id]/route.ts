import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    { success: false, error: 'Product detail endpoint is not configured yet.' },
    { status: 501 }
  );
}
