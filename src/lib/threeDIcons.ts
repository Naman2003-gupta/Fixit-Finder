export type ThreeDIconName =
  | 'brand'
  | 'brain'
  | 'chart'
  | 'neural'
  | 'camera'
  | 'microphone'
  | 'wallet'
  | 'package'
  | 'laptop'
  | 'smartphone'
  | 'tablet'
  | 'headphones'
  | 'smartwatch'
  | 'shop'
  | 'location'
  | 'home'
  | 'phone'
  | 'clock'
  | 'search'
  | 'chat'
  | 'book'
  | 'signal'
  | 'dashboard'
  | 'save'
  | 'trash'
  | 'trophy'
  | 'leaf'
  | 'badge'
  | 'lightning'
  | 'cart'
  | 'briefcase'
  | 'user'
  | 'eye'
  | 'warning'
  | 'success'
  | 'map'
  | 'tool';

function includesAny(value: string, matches: string[]) {
  return matches.some((match) => value.includes(match));
}

export function resolveThreeDIconName(source?: string | null): ThreeDIconName {
  const value = (source || '').toLowerCase();

  if (!value) return 'tool';

  if (includesAny(value, ['brain', 'ai diagnosis', 'multi-modal', '🧠'])) return 'brain';
  if (includesAny(value, ['neural', 'robot', 'fixit ai', '🤖', 'community'])) return 'neural';
  if (includesAny(value, ['analytics', 'chart', 'price', 'money saved', '📊', '💸', '💰'])) return 'chart';
  if (includesAny(value, ['camera', 'photo', 'qr', 'upload', '📷', '📸'])) return 'camera';
  if (includesAny(value, ['voice', 'mic', 'microphone', '🎤', '🎙'])) return 'microphone';
  if (includesAny(value, ['wallet', 'payment', 'cash'])) return 'wallet';
  if (includesAny(value, ['package', 'vault', 'inventory', '📦'])) return 'package';
  if (includesAny(value, ['laptop', '💻'])) return 'laptop';
  if (includesAny(value, ['smartphone', 'phone', 'iphone', '📱'])) return 'smartphone';
  if (includesAny(value, ['tablet', 'ipad', '📟'])) return 'tablet';
  if (includesAny(value, ['headphones', 'audio', '🎧'])) return 'headphones';
  if (includesAny(value, ['watch', 'smartwatch', '⌚'])) return 'smartwatch';
  if (includesAny(value, ['shop', 'store', 'vendor', '🏪'])) return 'shop';
  if (includesAny(value, ['location', 'current location', 'distance', '📍'])) return 'location';
  if (includesAny(value, ['home', 'remote assistance', '🏠'])) return 'home';
  if (includesAny(value, ['call', 'phone number', '📞'])) return 'phone';
  if (includesAny(value, ['clock', 'time', 'hours', 'repair duration', '🕐', '⏱'])) return 'clock';
  if (includesAny(value, ['search', 'find', 'glass ui search', '🔍'])) return 'search';
  if (includesAny(value, ['chat', 'forum', 'answers', 'message', '💬'])) return 'chat';
  if (includesAny(value, ['guide', 'read', 'book', '📖', '📘'])) return 'book';
  if (includesAny(value, ['offline', 'wifi', 'signal', '📡'])) return 'signal';
  if (includesAny(value, ['dashboard'])) return 'dashboard';
  if (includesAny(value, ['save', '💾'])) return 'save';
  if (includesAny(value, ['delete', 'remove', 'trash', '🗑'])) return 'trash';
  if (includesAny(value, ['trophy', 'xp', '🏆'])) return 'trophy';
  if (includesAny(value, ['leaf', 'sustainability', 'co₂', '🌱'])) return 'leaf';
  if (includesAny(value, ['badge', 'solved'])) return 'badge';
  if (includesAny(value, ['lightning', '⚡'])) return 'lightning';
  if (includesAny(value, ['cart', 'parts store', '🛍', '🛒'])) return 'cart';
  if (includesAny(value, ['briefcase', 'linkedin', '💼'])) return 'briefcase';
  if (includesAny(value, ['user', 'profile', 'avatar', '👤'])) return 'user';
  if (includesAny(value, ['eye', 'views', '👁'])) return 'eye';
  if (includesAny(value, ['warning', 'alert', '⚠'])) return 'warning';
  if (includesAny(value, ['success', 'fixed', 'done', '✅'])) return 'success';
  if (includesAny(value, ['map', 'directions', '🗺'])) return 'map';
  if (includesAny(value, ['brand', 'fixitfinder', 'logo'])) return 'brand';

  return 'tool';
}
