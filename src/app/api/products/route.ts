import { NextRequest, NextResponse } from 'next/server';

// Sample products for when database is not available
const sampleProducts = [
  {
    _id: '1',
    name: 'Dell XPS 15',
    slug: 'dell-xps-15',
    category: 'Laptop',
    description: 'Premium ultrabook with stunning display',
    commonIssues: [{ title: 'Keyboard not working' }, { title: 'Battery draining fast' }]
  },
  {
    _id: '2',
    name: 'iPhone 14 Pro',
    slug: 'iphone-14-pro',
    category: 'Smartphone',
    description: 'Apple flagship smartphone',
    commonIssues: [{ title: 'Screen cracked' }, { title: 'Battery health low' }]
  },
  {
    _id: '3',
    name: 'Samsung Galaxy Tab S8',
    slug: 'samsung-tab-s8',
    category: 'Tablet',
    description: 'Android tablet with S Pen',
    commonIssues: [{ title: 'Charging issues' }, { title: 'Screen flickering' }]
  },
  {
    _id: '4',
    name: 'Sony WH-1000XM4',
    slug: 'sony-wh-1000xm4',
    category: 'Headphones',
    description: 'Noise-cancelling headphones',
    commonIssues: [{ title: 'Battery not charging' }, { title: 'Bluetooth connectivity' }]
  },
  {
    _id: '5',
    name: 'Apple Watch Series 8',
    slug: 'apple-watch-series-8',
    category: 'Smartwatch',
    description: 'Advanced health tracker',
    commonIssues: [{ title: 'Heart rate sensor' }, { title: 'Battery drain' }]
  }
];

export async function GET(request: NextRequest) {
  try {
    // Return sample products directly (no database needed for now)
    return NextResponse.json({ 
      success: true, 
      products: sampleProducts,
      message: 'Welcome to FixIt Finder! Add your MongoDB URI to connect to real data.'
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ 
      success: true, 
      products: sampleProducts
    });
  }
}

export async function POST(request: NextRequest) {
  return NextResponse.json(
    { success: false, error: 'Database not configured. Please add MONGODB_URI to .env.local' },
    { status: 503 }
  );
}