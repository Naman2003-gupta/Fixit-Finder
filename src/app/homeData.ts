export const categories = [
  {
    name: 'Laptop',
    icon: 'laptop',
    image:
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900&h=900&fit=crop',
    count: 24,
    issue: 'Keyboard and thermal issues',
  },
  {
    name: 'Smartphone',
    icon: 'smartphone',
    image:
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900&h=900&fit=crop',
    count: 31,
    issue: 'Screen damage and battery drain',
  },
  {
    name: 'Tablet',
    icon: 'tablet',
    image:
      'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=900&h=900&fit=crop',
    count: 18,
    issue: 'Charging port and display fixes',
  },
  {
    name: 'Headphones',
    icon: 'headphones',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&h=900&fit=crop',
    count: 15,
    issue: 'Audio imbalance and connection drops',
  },
  {
    name: 'Smartwatch',
    icon: 'smartwatch',
    image:
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=900&h=900&fit=crop',
    count: 12,
    issue: 'Sensor, battery, and band issues',
  },
];

export const featureCards = [
  {
    icon: 'search',
    title: 'Glass UI search',
    text: 'A bigger, clearer hero gives mobile users fast access to the repair flow immediately.',
  },
  {
    icon: 'brain',
    title: 'AI diagnosis flow',
    text: 'Turn natural language into repair guidance and next-step confidence in seconds.',
  },
  {
    icon: 'camera',
    title: 'Camera and QR entry',
    text: 'Start from a photo or barcode scan when typing the problem is the slow path.',
  },
  {
    icon: 'microphone',
    title: 'Voice capture',
    text: 'Dictate the issue directly into the hero and keep the interaction hands-free.',
  },
  {
    icon: 'chart',
    title: 'Price comparison',
    text: 'Preview nearby repair estimates before choosing DIY or professional help.',
  },
  {
    icon: 'package',
    title: 'Device vault',
    text: 'Track serial numbers and warranties so future repairs feel less repetitive.',
  },
];

export const featuredArticles = [
  {
    title: "Laptop keyboard not working? Here's how to fix it",
    description: 'A clean repair path for stuck keys, ghost typing, and replacement decisions.',
    image:
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=1200&h=900&fit=crop',
    category: 'Laptop repair',
    readTime: '5 min read',
    href: '/diagnose?problem=laptop+keyboard+not+working',
  },
  {
    title: 'iPhone screen replacement: DIY or pro?',
    description: 'Know when to handle the cracked screen yourself and when the risk is not worth it.',
    image:
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=1200&h=900&fit=crop',
    category: 'Smartphone repair',
    readTime: '8 min read',
    href: '/diagnose?problem=iphone+screen+cracked',
  },
  {
    title: 'Battery draining fast? Build a battery health plan',
    description: 'Separate software drain from failing cells and worn chargers with quick checks.',
    image:
      'https://images.unsplash.com/photo-1593941707882-b5bc1496c3c3?w=1200&h=900&fit=crop',
    category: 'Battery care',
    readTime: '6 min read',
    href: '/diagnose?problem=battery+draining+fast',
  },
];

export function getProductIcon(category: string) {
  const normalized = category.toLowerCase();

  if (normalized.includes('laptop')) return 'laptop';
  if (normalized.includes('phone')) return 'smartphone';
  if (normalized.includes('tablet')) return 'tablet';
  if (normalized.includes('head')) return 'headphones';
  if (normalized.includes('watch')) return 'smartwatch';
  return 'tool';
}
