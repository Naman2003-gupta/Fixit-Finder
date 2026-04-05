'use client';

import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import HeroScene from '@/components/HeroScene';
import ThreeDIcon from '@/components/ThreeDIcon';
import { useTheme } from '@/context/ThemeContext';
import { categories, featureCards, featuredArticles, getProductIcon } from './homeData';
import styles from './page.module.css';

interface Product {
  _id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  commonIssues: Array<{ title: string }>;
}

interface Device {
  id: string;
  name: string;
  model: string;
  serialNumber: string;
  purchaseDate: string;
  warrantyExpiry: string;
}

interface ShopPrice {
  shopName: string;
  price: number;
  distance: string;
  rating: number;
  estimatedTime: string;
}

type SpeechRecognitionEventLike = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

type BrowserSpeechRecognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives?: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type ThemeVars = CSSProperties & Record<string, string>;

function ModalShell({
  title,
  description,
  onClose,
  children,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div>
            <h2 className={styles.modalTitle}>{title}</h2>
            {description ? <p className={styles.modalText}>{description}</p> : null}
          </div>
          <button type="button" className={styles.closeButton} onClick={onClose}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function stopMediaTracks(video: HTMLVideoElement | null) {
  const stream = video?.srcObject;

  if (stream instanceof MediaStream) {
    stream.getTracks().forEach((track) => track.stop());
  }

  if (video) {
    video.srcObject = null;
  }
}

export default function Home() {
  const router = useRouter();
  const { data: session } = useSession();
  const { theme } = useTheme();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [voiceText, setVoiceText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [showWarrantyAlert, setShowWarrantyAlert] = useState(false);
  const [showPriceComparison, setShowPriceComparison] = useState(false);
  const [showErrorCodeModal, setShowErrorCodeModal] = useState(false);
  const [showDeviceInventory, setShowDeviceInventory] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [devices, setDevices] = useState<Device[]>([]);
  const [newDevice, setNewDevice] = useState<Partial<Device>>({});
  const [errorCode, setErrorCode] = useState('');
  const [errorSolution, setErrorSolution] = useState('');
  const [priceComparisonData, setPriceComparisonData] = useState<ShopPrice[]>([]);
  const [selectedIssue, setSelectedIssue] = useState('');
  const [selectedDeviceType, setSelectedDeviceType] = useState('');

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const isDark = theme === 'dark';
  useEffect(() => {
    const savedDevices = localStorage.getItem('userDevices');
    if (!savedDevices) return;

    const parsedDevices = JSON.parse(savedDevices) as Device[];
    setDevices(parsedDevices);
    const expiringSoon = parsedDevices.some((device) => {
      if (!device.warrantyExpiry) return false;
      const daysLeft = Math.ceil(
        (new Date(device.warrantyExpiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      );
      return daysLeft > 0 && daysLeft <= 30;
    });
    setShowWarrantyAlert(expiringSoon);
  }, []);

  useEffect(() => {
    fetch('/api/products')
      .then((response) => response.json())
      .then((data) => {
        setProducts(data.products || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      stopMediaTracks(videoRef.current);
    };
  }, []);

  const addDevice = () => {
    if (!newDevice.name || !newDevice.model || !newDevice.serialNumber) return;

    const device: Device = {
      id: Date.now().toString(),
      name: newDevice.name,
      model: newDevice.model,
      serialNumber: newDevice.serialNumber,
      purchaseDate: newDevice.purchaseDate || new Date().toISOString().split('T')[0],
      warrantyExpiry: newDevice.warrantyExpiry || '',
    };

    const updatedDevices = [...devices, device];
    setDevices(updatedDevices);
    localStorage.setItem('userDevices', JSON.stringify(updatedDevices));
    setNewDevice({});
  };

  const getPriceComparison = (deviceType: string, issue: string) => {
    setSelectedDeviceType(deviceType);
    setSelectedIssue(issue);
    setPriceComparisonData([
      { shopName: 'TechFix Pro', price: 2499, distance: '0.3 km', rating: 4.8, estimatedTime: '2 hours' },
      { shopName: 'Quick Repair', price: 1999, distance: '0.7 km', rating: 4.5, estimatedTime: '1.5 hours' },
      { shopName: 'Expert Care', price: 2999, distance: '1.2 km', rating: 4.9, estimatedTime: '1 hour' },
      { shopName: 'Budget Fix', price: 1499, distance: '2.1 km', rating: 4.2, estimatedTime: '3 hours' },
    ]);
    setShowPriceComparison(true);
  };

  const lookupErrorCode = (code: string) => {
    const errorDatabase: Record<string, string> = {
      '0X80070002': 'File-not-found error. Start with system file verification and update cache cleanup.',
      BLACK_SCREEN: 'Force restart first, then test brightness, display output, and boot accessories.',
      'BATTERY_0%':
        'Run a calibration cycle and verify the charger is still delivering rated wattage.',
      NO_BOOT: 'Check BIOS boot order, storage visibility, and whether the boot drive is seated correctly.',
      BLUE_SCREEN: 'Review recent driver changes, test memory stability, and inspect crash history.',
    };

    setErrorSolution(
      errorDatabase[code.trim().toUpperCase()] ||
        'No exact match yet. Start with a restart, safe mode, and recent hardware or driver changes.'
    );
    setShowErrorCodeModal(true);
  };

  const startVoiceCapture = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      return;
    }

    const speechWindow = window as Window & {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const VoiceRecognition =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (!VoiceRecognition) {
      alert('Voice recognition is not available in this browser.');
      return;
    }

    const recognition = new VoiceRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim();
      setVoiceText(transcript);
      setSearchTerm(transcript);
    };
    recognition.onend = () => {
      setIsRecording(false);
      recognitionRef.current = null;
    };
    recognition.onerror = () => {
      setIsRecording(false);
      recognitionRef.current = null;
    };
    recognitionRef.current = recognition;
    setIsRecording(true);
    recognition.start();
  };

  const startQRScanner = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      alert('Camera access is not available in this browser.');
      return;
    }

    setShowQRScanner(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setShowQRScanner(false);
    }
  };

  const handleSearch = () => {
    const query = searchTerm || voiceText;
    router.push(
      query.trim() ? `/diagnose?problem=${encodeURIComponent(query.trim())}` : '/diagnose'
    );
  };

  const visibleProducts =
    searchTerm.trim().length > 0
      ? products.filter((product) =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : products;

  const themeVars: ThemeVars = isDark
    ? {
        '--page-bg': 'linear-gradient(180deg, #030711 0%, #08111f 42%, #040a16 100%)',
        '--page-accent-soft': 'rgba(67, 56, 202, 0.24)',
        '--page-accent-hard': 'rgba(37, 99, 235, 0.22)',
        '--panel-bg': 'rgba(8, 15, 29, 0.48)',
        '--panel-bg-strong': 'rgba(8, 15, 29, 0.88)',
        '--panel-border': 'rgba(148, 163, 184, 0.14)',
        '--panel-shadow': '0 26px 72px rgba(2, 6, 23, 0.28)',
        '--text-primary': '#f8fbff',
        '--text-secondary': '#cad7e9',
        '--text-muted': '#8ea2bc',
        '--accent': '#7dd3fc',
        '--accent-strong': '#818cf8',
        '--surface': 'rgba(255, 255, 255, 0.06)',
        '--input-bg': 'rgba(255, 255, 255, 0.06)',
        '--input-border': 'rgba(148, 163, 184, 0.14)',
        '--scene-opacity': '0.92',
      }
    : {
        '--page-bg': 'linear-gradient(180deg, #f8fbff 0%, #eef5ff 48%, #f9fcff 100%)',
        '--page-accent-soft': 'rgba(96, 165, 250, 0.18)',
        '--page-accent-hard': 'rgba(67, 56, 202, 0.16)',
        '--panel-bg': 'rgba(255, 255, 255, 0.64)',
        '--panel-bg-strong': 'rgba(255, 255, 255, 0.9)',
        '--panel-border': 'rgba(37, 99, 235, 0.12)',
        '--panel-shadow': '0 24px 64px rgba(37, 99, 235, 0.12)',
        '--text-primary': '#08111f',
        '--text-secondary': '#314154',
        '--text-muted': '#66778d',
        '--accent': '#2563eb',
        '--accent-strong': '#4338ca',
        '--surface': 'rgba(255, 255, 255, 0.7)',
        '--input-bg': 'rgba(255, 255, 255, 0.78)',
        '--input-border': 'rgba(37, 99, 235, 0.12)',
        '--scene-opacity': '0.72',
      };

  return (
    <div className={styles.page} style={themeVars}>
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          if (event.target.files?.[0]) router.push('/diagnose');
        }}
      />

      <section className={styles.hero}>
        <div className={styles.heroBackdrop}>
          <div className={styles.heroModelStage}>
            <HeroScene isDark={isDark} className={styles.heroScene} />
            <div className={styles.heroModelAura} />
          </div>
          <div className={styles.heroGlowA} />
          <div className={styles.heroGlowB} />
          <div className={styles.heroGridVeil} />
        </div>

        <div className={styles.heroInner}>
          <div className={`${styles.glassPanel} ${styles.heroCopy}`}>
            <p className={styles.heroThemeLine}>
              FixItFinder helps you diagnose device issues, compare repair options, and find
              trusted help nearby.
            </p>

            <div className={styles.searchCluster}>
              <div className={styles.searchShell}>
                <input
                  type="text"
                  className={styles.searchInput}
                  placeholder="Describe the issue, device, or error code..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  onKeyDown={(event) => event.key === 'Enter' && handleSearch()}
                />
                <div className={styles.iconCluster}>
                  <button
                    type="button"
                    className={styles.utilityButton}
                    onClick={() => imageInputRef.current?.click()}
                    aria-label="Upload an image"
                  >
                    <ThreeDIcon name="camera" size={22} float={false} />
                  </button>
                  <button
                    type="button"
                    className={`${styles.utilityButton} ${
                      isRecording ? styles.utilityButtonActive : ''
                    }`}
                    onClick={startVoiceCapture}
                    aria-label="Use voice input"
                  >
                    <ThreeDIcon name="microphone" size={22} float={false} />
                  </button>
                  <button
                    type="button"
                    className={styles.utilityButton}
                    onClick={startQRScanner}
                    aria-label="Scan a QR label"
                  >
                    <ThreeDIcon name="signal" size={22} float={false} />
                  </button>
                </div>
              </div>

              {voiceText ? (
                <div className={styles.voiceChip}>
                  <span className={styles.voiceChipText}>Voice capture: “{voiceText}”</span>
                  <button
                    type="button"
                    className={`${styles.utilityButton} ${styles.voiceDismiss}`}
                    onClick={() => setVoiceText('')}
                  >
                    ✕
                  </button>
                </div>
              ) : null}
            </div>

            <div className={styles.heroActions}>
              <button type="button" className={styles.primaryButton} onClick={handleSearch}>
                Start diagnosis
                <span>→</span>
              </button>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => setShowDeviceInventory(true)}
              >
                Open device vault
                <span>→</span>
              </button>
            </div>

            <div className={styles.heroStats}>
              <div className={styles.statCard}>
                <span className={styles.statValue}>10K+</span>
                <span className={styles.statLabel}>repairs started</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statValue}>98%</span>
                <span className={styles.statLabel}>guided success</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statValue}>24/7</span>
                <span className={styles.statLabel}>AI support</span>
              </div>
            </div>
          </div>

          <div className={styles.heroSide}>
            <div className={`${styles.glassPanel} ${styles.signalCard}`}>
              <span className={styles.cardEyebrow}>Repair command center</span>
              <div>
                <h2 className={styles.panelTitle}>Your next repair step is ready.</h2>
                <p className={styles.panelText}>
                  Keep devices organized, compare nearby quotes, and jump into guided
                  troubleshooting from one place.
                </p>
              </div>
              <div className={styles.signalGrid}>
                <div className={styles.signalBlock}>
                  <span className={styles.signalLabel}>Saved devices</span>
                  <span className={styles.signalValue}>{devices.length}</span>
                </div>
                <div className={styles.signalBlock}>
                  <span className={styles.signalLabel}>Indexed products</span>
                  <span className={styles.signalValue}>{products.length || '…'}</span>
                </div>
                <div className={styles.signalBlock}>
                  <span className={styles.signalLabel}>Session mode</span>
                  <span className={styles.signalValue}>
                    {session?.user ? 'Signed in' : 'Guest ready'}
                  </span>
                </div>
                <div className={styles.signalBlock}>
                  <span className={styles.signalLabel}>Layout bias</span>
                  <span className={styles.signalValue}>Mobile first</span>
                </div>
              </div>
            </div>

            <div className={`${styles.glassPanel} ${styles.quickActionsCard}`}>
              <span className={styles.cardEyebrow}>Quick actions</span>
              <div className={styles.quickActionGrid}>
                <button
                  type="button"
                  className={styles.quickAction}
                  onClick={() => setShowDeviceInventory(true)}
                >
                  <span className={styles.quickActionLabel}>Device vault</span>
                  <span className={styles.quickActionMeta}>Save serials and warranties.</span>
                </button>
                <button
                  type="button"
                  className={styles.quickAction}
                  onClick={() => getPriceComparison('Smartphone', 'Cracked display')}
                >
                  <span className={styles.quickActionLabel}>Compare prices</span>
                  <span className={styles.quickActionMeta}>Preview local repair quotes.</span>
                </button>
                <button
                  type="button"
                  className={styles.quickAction}
                  onClick={() => setShowErrorCodeModal(true)}
                >
                  <span className={styles.quickActionLabel}>Error lookup</span>
                  <span className={styles.quickActionMeta}>Decode shutdowns and boot loops.</span>
                </button>
                <button type="button" className={styles.quickAction} onClick={startQRScanner}>
                  <span className={styles.quickActionLabel}>Scan QR label</span>
                  <span className={styles.quickActionMeta}>Use camera when model text is hidden.</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionEyebrow}>Glass system</span>
          <h2 className={styles.sectionTitle}>A hero-first homepage still needs useful support cards.</h2>
          <p className={styles.sectionText}>
            These sections keep the same frosted surfaces and high-contrast feel without stealing
            attention from the hero.
          </p>
        </div>
        <div className={styles.featureGrid}>
          {featureCards.map((feature) => (
            <div key={feature.title} className={styles.featureCard}>
              <div className={styles.featureIcon}>
                <ThreeDIcon name={feature.icon} size={54} />
              </div>
              <h3 className={styles.featureTitle}>{feature.title}</h3>
              <p className={styles.featureText}>{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionEyebrow}>Browse by device</span>
          <h2 className={styles.sectionTitle}>Tap a category and compare a likely repair.</h2>
          <p className={styles.sectionText}>
            Category cards stay visual, but each one still does useful work immediately.
          </p>
        </div>
        <div className={styles.categoryGrid}>
          {categories.map((category) => (
            <button
              key={category.name}
              type="button"
              className={styles.categoryCard}
              onClick={() => getPriceComparison(category.name, category.issue)}
            >
              <div className={styles.categoryMedia}>
                <img src={category.image} alt={category.name} className={styles.categoryImage} />
                <div className={styles.categoryOverlay}>
                  <span className={styles.categoryIcon}>
                    <ThreeDIcon name={category.icon} size={44} />
                  </span>
                  <span className={styles.categoryCount}>{category.count}+ fixes</span>
                </div>
              </div>
              <div className={styles.categoryContent}>
                <h3 className={styles.categoryTitle}>{category.name}</h3>
                <p className={styles.categoryMeta}>{category.issue}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionEyebrow}>Guides</span>
          <h2 className={styles.sectionTitle}>Support content stays one step away from diagnosis.</h2>
        </div>
        <div className={styles.articleGrid}>
          {featuredArticles.map((article) => (
            <Link key={article.title} href={article.href} className={styles.articleCard}>
              <div className={styles.articleMedia}>
                <img src={article.image} alt={article.title} className={styles.articleImage} />
                <div className={styles.articleGradient} />
                <span className={styles.articleBadge}>{article.category}</span>
              </div>
              <div className={styles.articleContent}>
                <h3 className={styles.articleTitle}>{article.title}</h3>
                <p className={styles.articleText}>{article.description}</p>
                <div className={styles.articleFooter}>
                  <span>{article.readTime}</span>
                  <span className={styles.productArrow}>Read guide →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionEyebrow}>Popular products</span>
          <h2 className={styles.sectionTitle}>Searching from the hero can filter this grid instantly.</h2>
        </div>
        {loading ? (
          <div className={styles.loadingState}>
            <div className={styles.loadingRing} />
            <p className={styles.sectionText}>Loading product catalog...</p>
          </div>
        ) : (
          <div className={styles.productGrid}>
            {visibleProducts.slice(0, 4).map((product) => (
              <Link key={product._id} href={`/product/${product.slug}`} className={styles.productCard}>
                <div className={styles.productIcon}>
                  <ThreeDIcon name={getProductIcon(product.category)} size={62} />
                </div>
                <div className={styles.productMeta}>
                  <span className={styles.productTag}>{product.category}</span>
                  <h3 className={styles.productTitle}>{product.name}</h3>
                  <p className={styles.productText}>
                    {product.description ||
                      product.commonIssues?.[0]?.title ||
                      'Open the repair profile and review the most common failures.'}
                  </p>
                </div>
                <span className={styles.productArrow}>Open repair profile →</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className={`${styles.section} ${styles.ctaSection}`}>
        <div className={`${styles.glassPanel} ${styles.ctaCard}`}>
          <div className={styles.ctaCopy}>
            <span className={styles.cardEyebrow}>Ready to fix</span>
            <h2 className={styles.sectionTitle}>
              Start with a diagnosis, save device details, and move to the right repair faster.
            </h2>
            <p className={styles.sectionText}>
              FixItFinder keeps guided troubleshooting, device history, and next actions in one
              place.
            </p>
          </div>
          <div className={styles.ctaActions}>
            <Link href="/diagnose" className={styles.primaryButton}>
              Diagnose a device
              <span>→</span>
            </Link>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => setShowDeviceInventory(true)}
            >
              Save a device
              <span>→</span>
            </button>
          </div>
        </div>
      </section>

      {showDeviceInventory && (
        <ModalShell
          title="My devices"
          description="Keep the details that make repeat repairs faster."
          onClose={() => setShowDeviceInventory(false)}
        >
          <div className={styles.modalGrid}>
            <input
              type="text"
              className={styles.modalInput}
              placeholder="Device name"
              value={newDevice.name || ''}
              onChange={(event) => setNewDevice((current) => ({ ...current, name: event.target.value }))}
            />
            <input
              type="text"
              className={styles.modalInput}
              placeholder="Model"
              value={newDevice.model || ''}
              onChange={(event) => setNewDevice((current) => ({ ...current, model: event.target.value }))}
            />
            <input
              type="text"
              className={styles.modalInput}
              placeholder="Serial number"
              value={newDevice.serialNumber || ''}
              onChange={(event) =>
                setNewDevice((current) => ({ ...current, serialNumber: event.target.value }))
              }
            />
            <input
              type="date"
              className={styles.modalInput}
              value={newDevice.purchaseDate || ''}
              onChange={(event) =>
                setNewDevice((current) => ({ ...current, purchaseDate: event.target.value }))
              }
            />
            <input
              type="date"
              className={styles.modalInput}
              value={newDevice.warrantyExpiry || ''}
              onChange={(event) =>
                setNewDevice((current) => ({ ...current, warrantyExpiry: event.target.value }))
              }
            />
            <button type="button" className={styles.modalButton} onClick={addDevice}>
              Add device
            </button>
            {devices.length === 0 ? (
              <div className={styles.emptyState}>No devices saved yet.</div>
            ) : (
              devices.map((device) => (
                <div key={device.id} className={styles.listCard}>
                  <span className={styles.listTitle}>
                    {device.name} · {device.model}
                  </span>
                  <span className={styles.listMeta}>Serial: {device.serialNumber}</span>
                  <span className={styles.listMeta}>
                    Warranty: {device.warrantyExpiry || 'Not added'}
                  </span>
                </div>
              ))
            )}
          </div>
        </ModalShell>
      )}

      {showPriceComparison && (
        <ModalShell
          title={`${selectedDeviceType} repair prices`}
          description={`Issue focus: ${selectedIssue}`}
          onClose={() => setShowPriceComparison(false)}
        >
          <div className={styles.modalGrid}>
            {priceComparisonData.map((shop) => (
              <div key={shop.shopName} className={styles.listCard}>
                <div className={styles.priceRow}>
                  <span className={styles.listTitle}>{shop.shopName}</span>
                  <span className={styles.priceValue}>₹{shop.price}</span>
                </div>
                <span className={styles.listMeta}>
                  {shop.distance} · ⭐ {shop.rating} · {shop.estimatedTime}
                </span>
                <button type="button" className={styles.modalButton}>
                  Book this repair
                </button>
              </div>
            ))}
          </div>
        </ModalShell>
      )}

      {showErrorCodeModal && (
        <ModalShell
          title="Error code lookup"
          description="Decode the issue and decide whether it needs diagnostics, firmware, or hardware work."
          onClose={() => setShowErrorCodeModal(false)}
        >
          <div className={styles.modalGrid}>
            <input
              type="text"
              className={styles.modalInput}
              placeholder="Enter an error code"
              value={errorCode}
              onChange={(event) => setErrorCode(event.target.value)}
            />
            <button
              type="button"
              className={styles.modalButton}
              onClick={() => lookupErrorCode(errorCode)}
            >
              Check code
            </button>
            {errorSolution ? (
              <div className={styles.listCard}>
                <span className={styles.listTitle}>Suggested next step</span>
                <span className={styles.listMeta}>{errorSolution}</span>
              </div>
            ) : null}
          </div>
        </ModalShell>
      )}

      {showQRScanner && (
        <ModalShell
          title="Scan device QR or barcode"
          description="Use the rear camera to capture model labels, service tags, or serial stickers."
          onClose={() => {
            stopMediaTracks(videoRef.current);
            setShowQRScanner(false);
          }}
        >
          <div className={styles.modalGrid}>
            <video ref={videoRef} className={styles.qrVideo} />
            <button
              type="button"
              className={styles.modalButton}
              onClick={() => {
                stopMediaTracks(videoRef.current);
                setShowQRScanner(false);
              }}
            >
              Stop camera
            </button>
          </div>
        </ModalShell>
      )}

      {showWarrantyAlert && (
        <ModalShell
          title="Warranty expiring soon"
          description="One or more devices in your vault are nearing the end of coverage."
          onClose={() => setShowWarrantyAlert(false)}
        >
          <div className={styles.modalGrid}>
            <div className={styles.modalNotice}>
              Check your saved devices and decide whether to claim service before the repair cost becomes yours.
            </div>
            <button
              type="button"
              className={styles.modalButton}
              onClick={() => {
                setShowWarrantyAlert(false);
                setShowDeviceInventory(true);
              }}
            >
              Review saved devices
            </button>
          </div>
        </ModalShell>
      )}
    </div>
  );
}
