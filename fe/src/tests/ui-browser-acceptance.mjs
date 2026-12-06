#!/usr/bin/env node
/**
 * Black-Box Browser Acceptance & Visual Contract Test Suite (Node 22 + Chrome/Edge CDP)
 *
 * Verifies SPEC.md §5 against a real built Vite bundle (`vite preview`) using Headless
 * Chromium via Chrome DevTools Protocol (built-in `fetch` + `WebSocket`, zero npm deps):
 * - Deterministic `/api/v1/*` mock mode AND offline `503` graceful-degradation mode
 * - Desktop (`1280x800`, `1440x900`) & Mobile (`375x812`) across all public & protected routes
 * - Console/runtime error, broken image, horizontal overflow, `#1677ff` CTA, `font-tahoma`, and emoji guards
 * - Interactive flows: Landing -> `/shop?category=...`, `/stories/:slug`, `HeritageModal`
 *   (56px BHTT header, 8px radius, Tab trap, Esc close, z-[10010] dirty confirm),
 *   `/admin` 375px mobile sidebar drawer toggle, `/heritage-map` 2-finger gesture tooltip,
 *   and `/products/...` + `/passport/...` WebGL/ErrorBoundary safety.
 */

import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FE_DIR = path.resolve(__dirname, '../..');

const ONE_BY_ONE_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

function parseArgs(argv) {
  const opts = {
    port: Number(process.env.ACCEPTANCE_PORT || 4173),
    cdpPort: Number(process.env.ACCEPTANCE_CDP_PORT || 9226),
    baseUrl: null,
    screenshotsDir: null,
    skipOffline: false,
    offlineOnly: false,
    json: false,
    verbose: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--port') opts.port = Number(argv[++i]);
    else if (a === '--cdp-port') opts.cdpPort = Number(argv[++i]);
    else if (a === '--base-url') opts.baseUrl = argv[++i];
    else if (a === '--screenshots-dir') opts.screenshotsDir = path.resolve(argv[++i]);
    else if (a === '--skip-offline') opts.skipOffline = true;
    else if (a === '--offline-only') opts.offlineOnly = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--verbose') opts.verbose = true;
    else if (a === '--help' || a === '-h') {
      console.log(
        'Usage: node src/tests/ui-browser-acceptance.mjs [--port 4173] [--cdp-port 9226] [--base-url http://127.0.0.1:4173] [--screenshots-dir <dir>] [--skip-offline] [--offline-only] [--json] [--verbose]'
      );
      process.exit(0);
    }
  }
  return opts;
}

function findBrowserExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No Chrome or Edge executable found. Set CHROME_PATH environment variable.');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForHttp(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      // retry
    }
    await sleep(250);
  }
  return false;
}

function killProcessTree(proc) {
  if (!proc || !proc.pid) return;
  try {
    if (process.platform === 'win32') {
      execFileSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], {
        stdio: 'ignore',
      });
    } else {
      proc.kill('SIGKILL');
    }
  } catch {
    try {
      proc.kill('SIGKILL');
    } catch {
      // already exited
    }
  }
}

// ============================================================================
// Deterministic Mock Payloads (Matching fe/src/services/* Public DTOs)
// ============================================================================

const MOCK_VILLAGES = [
  {
    id: 1,
    name: 'Làng Gốm Bát Tràng',
    slug: 'lang-gom-bat-trang',
    region: 'Đồng Bằng Sông Hồng',
    province: 'Gia Lâm, Hà Nội',
    historicalSummary: 'Làng gốm cổ truyền bên tả ngạn sông Hồng với hơn 700 năm lịch sử men rạn và men lam.',
    foundingYearEstimate: 1100,
    latitude: 20.9772,
    longitude: 105.9136,
    coverImageUrl: '/images/vietnam-heritage/gom-su-bat-trang.jpg',
  },
  {
    id: 2,
    name: 'Làng Lụa Vạn Phúc',
    slug: 'lang-lua-van-phuc',
    region: 'Đồng Bằng Sông Hồng',
    province: 'Hà Đông, Hà Nội',
    historicalSummary: 'Cái nôi của lụa tơ tằm Vân cổ truyền với kỹ nghệ dệt khung cửi tinh xảo.',
    foundingYearEstimate: 1050,
    latitude: 20.9794,
    longitude: 105.7728,
    coverImageUrl: '/images/vietnam-heritage/lua-van-phuc.jpg',
  },
  {
    id: 3,
    name: 'Làng Đúc Đồng Đại Bái',
    slug: 'lang-duc-dong-dai-bai',
    region: 'Đồng Bằng Sông Hồng',
    province: 'Gia Bình, Bắc Ninh',
    historicalSummary: 'Làng nghề đúc đồng, gò đồng và khảm tam khí truyền thống nghìn năm Kinh Bắc.',
    foundingYearEstimate: 1018,
    latitude: 21.031,
    longitude: 106.185,
    coverImageUrl: '/images/vietnam-heritage/do-dong-trong-dong.jpg',
  },
  {
    id: 4,
    name: 'Làng Tranh Dân Gian Đông Hồ',
    slug: 'lang-tranh-dong-ho',
    region: 'Đồng Bằng Sông Hồng',
    province: 'Thuận Thành, Bắc Ninh',
    historicalSummary: 'Dòng tranh khắc gỗ mộc bản trên giấy điệp quét vỏ sò và sắc màu thảo mộc tự nhiên.',
    foundingYearEstimate: 1500,
    latitude: 21.0725,
    longitude: 106.0912,
    coverImageUrl: '/images/vietnam-heritage/tranh-dong-ho.jpg',
  },
];

const MOCK_PRODUCTS = [
  {
    id: 101,
    name: 'Bình Hút Lộc Men Rạn Cổ Bát Tràng - Tích Thuận Buồm Xuôi Gió',
    slug: 'binh-hut-loc-men-ran-bat-trang',
    skuCode: 'TC001',
    categoryId: 1,
    description: 'Bình hút lộc chế tác thủ công từ đất sét cao lanh Bát Tràng, nung củi 1.280°C.',
    materialInfo: 'Đất sét cao lanh Bát Tràng, men tro rạn cổ truyền',
    dimensions: 'Cao 42cm x Đường kính bụng 36cm',
    price: 4850000,
    imageUrl: '/images/luc-binh-men-ran-bat-trang.jpg',
    model3dUrl: '/models/ceramic_vase.glb',
    isUniqueArtwork: true,
    stockQuantity: 5,
    passportCode: 'VN-BT882194',
    artisanStory: 'Nghệ nhân Bùi Hoài Nam gắn bó hơn 45 năm phục dựng dòng men rạn cổ triều Lê.',
    artisan: {
      id: 1,
      title: 'Nghệ Nhân Ưu Tú Bát Tràng',
      bio: 'Hơn 45 năm gắn bó với lò nung và bàn xoay.',
      user: { fullName: 'Bùi Hoài Nam' },
      craftVillage: { name: 'Làng Gốm Bát Tràng', province: 'Gia Lâm, Hà Nội' },
    },
  },
  {
    id: 102,
    name: 'Khăn Lụa Tơ Tằm Tự Nhiên Vạn Phúc Dệt Họa Tiết Vân Mây',
    slug: 'khan-lua-to-tam-van-phuc',
    skuCode: 'TC002',
    categoryId: 2,
    description: 'Khăn lụa 100% tơ tằm dệt thủ công theo lối dệt lụa Vân cung đình.',
    materialInfo: '100% Sợi tơ tằm tự nhiên, nhuộm thảo mộc',
    dimensions: 'Dài 180cm x Rộng 70cm',
    price: 1250000,
    imageUrl: '/images/vietnam-heritage/lua-van-phuc.jpg',
    isUniqueArtwork: false,
    stockQuantity: 18,
    passportCode: 'VN-TC002',
    artisanStory: 'Xưởng dệt 4 đời tại Vạn Phúc.',
    artisan: {
      id: 2,
      title: 'Nghệ Nhân Dệt Lụa Vạn Phúc',
      bio: 'Truyền nhân đời thứ 4 của dòng họ dệt lụa Vạn Phúc.',
      user: { fullName: 'Triệu Thị Cát' },
      craftVillage: { name: 'Làng Lụa Vạn Phúc', province: 'Hà Đông, Hà Nội' },
    },
  },
  {
    id: 103,
    name: 'Đỉnh Đồng Tam Khí Đại Bái Chạm Khắc Rồng Chầu Mặt Nguyệt',
    slug: 'dinh-dong-tam-khi-dai-bai',
    skuCode: 'TC008',
    categoryId: 3,
    description: 'Đỉnh đồng đúc liền khối, khảm vàng bạc đồng đỏ thủ công theo kỹ nghệ Đại Bái.',
    materialInfo: 'Đồng đỏ nguyên chất khảm tam khí',
    dimensions: 'Cao 50cm x Nặng 12kg',
    price: 14500000,
    imageUrl: '/images/vietnam-heritage/do-dong-trong-dong.jpg',
    isUniqueArtwork: true,
    stockQuantity: 2,
    passportCode: 'VN-TC008',
    artisanStory: 'Kỹ nghệ khảm tam khí truyền đời tại Đại Bái.',
    artisan: {
      id: 3,
      title: 'Nghệ Nhân Đúc Đồng Đại Bái',
      bio: 'Hơn 35 năm giữ lửa lò đúc đồng cổ truyền.',
      user: { fullName: 'Nguyễn Văn Sơn' },
      craftVillage: { name: 'Làng Đúc Đồng Đại Bái', province: 'Gia Bình, Bắc Ninh' },
    },
  },
  {
    id: 104,
    name: 'Tranh Mộc Bản Dân Gian Đông Hồ - Vinh Hoa Phú Quý',
    slug: 'tranh-dan-gian-dong-ho-vinh-hoa',
    skuCode: 'TC004',
    categoryId: 8,
    description: 'Tranh khắc gỗ in mộc bản thủ công trên giấy điệp óng ánh vỏ sò điệp.',
    materialInfo: 'Giấy điệp, mực thảo mộc thiên nhiên',
    dimensions: '45cm x 35cm',
    price: 850000,
    imageUrl: '/images/vietnam-heritage/tranh-dong-ho.jpg',
    isUniqueArtwork: true,
    stockQuantity: 12,
    passportCode: 'VN-TC004',
    artisanStory: 'Gìn giữ hàng trăm bản khắc gỗ cổ từ triều Nguyễn.',
    artisan: {
      id: 4,
      title: 'Nghệ Nhân Ưu Tú Tranh Đông Hồ',
      bio: 'Truyền nhân dòng tranh dân gian Đông Hồ.',
      user: { fullName: 'Nguyễn Đăng Chế' },
      craftVillage: { name: 'Làng Tranh Đông Hồ', province: 'Thuận Thành, Bắc Ninh' },
    },
  },
];

const MOCK_PASSPORT = {
  id: 1,
  passportCode: 'VN-BT882194',
  serialNumber: 'BT-2026-0001',
  batchCode: 'BATCH-BT-2026-01',
  craftingVideoUrl: '',
  artisanStoryQuote: 'Mỗi đường men rạn là một vết thời gian của đất sét phù sa và lửa củi sông Hồng.',
  blockchainTxHash: '0x9f4c3b2a1e8d7f605432109876543210fedcba9876543210abcdef1234567890',
  blockchainTokenId: '882194',
  smartContractAddress: '0x3B882194dCe5b11e2f3A81A5c81d89B20021C7aB',
  verificationHash: '8a4e92f1d7b6c5a30192837465abcef0123456789abcdef0123456789abcdef0',
  scanCount: 14,
  status: 'ACTIVE',
  isClaimed: false,
  product: MOCK_PRODUCTS[0],
};

const MOCK_ARTICLES = [
  {
    id: 'art-1',
    title: 'Kỹ nghệ vuốt tay & nung củi men rạn cổ Bát Tràng',
    slug: 'nghe-gom-bat-trang',
    excerpt: 'Hành trình phục dựng bài men tro trấu và men rạn tam hợp qua 36 giờ giữ lửa lò bầu.',
    content:
      'Tại xưởng gốm cổ bên tả ngạn sông Hồng, từng thớ đất cao lanh được ủ kỹ qua nhiều tuần trước khi lên bàn xoay.\n\nSau khi phơi mộc và vẽ họa tiết men lam bằng bút lông thủ công, hiện vật được xếp vào lò bầu nung củi liên tục ở 1.280 độ C để hình thành mạng lưới men rạn tự nhiên độc bản.',
    coverImageUrl: '/images/luc-binh-men-ran-bat-trang.jpg',
    viewsCount: 1240,
    status: 'PUBLISHED',
    publishedAt: '2026-11-15T08:00:00Z',
    craftVillageName: 'Làng Gốm Bát Tràng',
    artisanName: 'Bùi Hoài Nam',
    craftVillage: { id: 1, name: 'Làng Gốm Bát Tràng', province: 'Gia Lâm, Hà Nội' },
    artisan: { id: 1, name: 'Bùi Hoài Nam', title: 'Nghệ Nhân Ưu Tú' },
  },
  {
    id: 'art-2',
    title: 'Sợi tơ tằm và khung dệt gỗ làng lụa Vạn Phúc',
    slug: 'soi-to-tam-van-phuc',
    excerpt: 'Từ nong kén ươm tơ đến những thước lụa Vân óng ả nhuộm màu lá bàng, củ nâu.',
    content: 'Nghề dệt lụa Vạn Phúc lưu giữ tinh hoa dệt thủ công hơn một thiên niên kỷ của đất Kinh Kỳ.',
    coverImageUrl: '/images/vietnam-heritage/lua-van-phuc.jpg',
    viewsCount: 890,
    status: 'PUBLISHED',
    publishedAt: '2026-11-20T09:00:00Z',
    craftVillageName: 'Làng Lụa Vạn Phúc',
    artisanName: 'Triệu Thị Cát',
    craftVillage: { id: 2, name: 'Làng Lụa Vạn Phúc', province: 'Hà Đông, Hà Nội' },
    artisan: { id: 2, name: 'Triệu Thị Cát', title: 'Nghệ Nhân Dệt Lụa' },
  },
];

const MOCK_TOURS = [
  {
    id: 'tour-1',
    title: 'Trải Nghiệm Vuốt Gốm Bàn Xoay & Men Rạn Bát Tràng',
    description: 'Thăm lò bầu cổ, nghe nghệ nhân kể chuyện men rạn và tự tay tạo hình tác phẩm gốm.',
    pricePerPerson: 450000,
    durationHours: 3,
    maxSlotsPerSession: 15,
    includedMaterials: 'Đất sét cao lanh, men lam, chi phí nung lò và giao tận nơi',
    images: ['/images/luc-binh-men-ran-bat-trang.jpg'],
    status: 'ACTIVE',
    villageName: 'Làng Gốm Bát Tràng',
    artisanName: 'Bùi Hoài Nam',
  },
];

const MOCK_CAMPAIGNS = [
  {
    id: 'cf-1',
    title: 'Phục dựng 12 bản khắc gỗ cổ làng tranh Đông Hồ thế kỷ XIX',
    description: 'Bảo tồn bộ ván khắc gỗ thị quý hiếm và truyền dạy cho thế hệ trẻ tại Thuận Thành.',
    craftVillageName: 'Làng Tranh Đông Hồ',
    artisanName: 'Nguyễn Đăng Chế',
    targetAmount: 150000000,
    currentAmount: 96500000,
    backersCount: 128,
    daysLeft: 24,
    coverImageUrl: '/images/vietnam-heritage/tranh-dong-ho.jpg',
    status: 'ACTIVE',
  },
];

function buildMockResponse(urlStr, method) {
  const u = new URL(urlStr);
  const p = u.pathname;

  if (p === '/api/v1/public/villages') {
    return { status: 200, body: { success: true, data: MOCK_VILLAGES } };
  }
  if (p === '/api/v1/public/villages/tree') {
    return {
      status: 200,
      body: {
        success: true,
        data: [
          {
            id: 'NORTH',
            code: 'NORTH',
            name: 'Đồng Bằng Sông Hồng',
            label: 'Đồng Bằng Sông Hồng',
            type: 'REGION',
            children: MOCK_VILLAGES.map((v) => ({
              id: String(v.id),
              code: v.slug,
              name: v.name,
              label: v.name,
              type: 'VILLAGE',
              latitude: v.latitude,
              longitude: v.longitude,
              province: v.province,
              region: v.region,
              children: [],
            })),
          },
        ],
      },
    };
  }
  if (p === '/api/v1/public/products' || p === '/api/v1/products') {
    return { status: 200, body: { success: true, data: MOCK_PRODUCTS } };
  }
  if (/^\/api\/v1\/public\/products\/\d+\/reviews\/summary$/.test(p)) {
    return {
      status: 200,
      body: {
        success: true,
        data: {
          productId: 101,
          averageRating: 4.9,
          totalReviews: 12,
          ratingDistribution: { 5: 11, 4: 1, 3: 0, 2: 0, 1: 0 },
        },
      },
    };
  }
  if (/^\/api\/v1\/public\/products\/\d+\/reviews$/.test(p)) {
    return {
      status: 200,
      body: {
        success: true,
        data: {
          content: [
            {
              id: 1,
              productId: 101,
              productName: MOCK_PRODUCTS[0].name,
              reviewerId: 3,
              reviewerName: 'Nguyễn Minh Hoàng',
              rating: 5,
              comment: 'Nước men rạn sâu và sắc nét đúng chuẩn Bát Tràng.',
              isVerifiedPurchase: true,
              status: 'PUBLISHED',
              helpfulCount: 14,
              createdAt: '2026-11-10T10:00:00Z',
            },
          ],
          totalElements: 1,
        },
      },
    };
  }
  if (p.startsWith('/api/v1/public/products/')) {
    const slug = p.split('/').pop();
    const found = MOCK_PRODUCTS.find((x) => x.slug === slug) || MOCK_PRODUCTS[0];
    return { status: 200, body: { success: true, data: found } };
  }
  if (p.startsWith('/api/v1/public/passports/')) {
    const code = p.split('/').pop();
    return { status: 200, body: { success: true, data: { ...MOCK_PASSPORT, passportCode: code || 'VN-BT882194' } } };
  }
  if (p === '/api/v1/map/locations') {
    return {
      status: 200,
      body: {
        type: 'FeatureCollection',
        features: MOCK_VILLAGES.map((v) => ({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [v.longitude, v.latitude] },
          properties: {
            id: v.id,
            title: v.name,
            category: 'VILLAGE_OFFICIAL',
            craftVillageId: v.id,
            craftVillageName: v.name,
            description: v.historicalSummary,
            images: [v.coverImageUrl],
            approvalStatus: 'APPROVED',
          },
        })),
      },
    };
  }
  if (p === '/api/v1/tours') {
    return { status: 200, body: { success: true, data: MOCK_TOURS } };
  }
  if (p === '/api/v1/crowdfunding') {
    return { status: 200, body: { success: true, data: MOCK_CAMPAIGNS } };
  }
  if (p === '/api/v1/articles') {
    return {
      status: 200,
      body: {
        success: true,
        data: {
          content: MOCK_ARTICLES,
          page: 0,
          size: 10,
          totalElements: MOCK_ARTICLES.length,
          totalPages: 1,
          last: true,
        },
      },
    };
  }
  if (p.startsWith('/api/v1/articles/')) {
    const slug = p.split('/').pop();
    const found = MOCK_ARTICLES.find((a) => a.slug === slug) || MOCK_ARTICLES[0];
    return { status: 200, body: { success: true, data: found } };
  }
  if (p.startsWith('/api/v1/public/group-sessions/')) {
    const code = p.split('/').pop() || 'TEST-GROUP';
    return {
      status: 200,
      body: {
        success: true,
        data: {
          groupCode: code,
          tourName: 'Hành Trình Di Sản Bát Tràng - Vạn Phúc',
          guideName: 'Trần Văn Hướng',
          targetLanguage: 'VI',
          activeTo: '2026-12-31T18:00:00Z',
          active: true,
          referralCode: 'HDV-TRANHUONG',
          notes: 'Đoàn tham quan trải nghiệm làng nghề truyền thống.',
        },
      },
    };
  }
  if (p.startsWith('/api/v1/reviews/')) {
    if (p.endsWith('/summary')) {
      return { status: 200, body: { success: true, data: { averageRating: 4.9, totalReviews: 12 } } };
    }
    return {
      status: 200,
      body: {
        success: true,
        data: [
          {
            id: 1,
            reviewerName: 'Nguyễn Minh Hoàng',
            rating: 5,
            comment: 'Nước men rạn sâu và sắc nét đúng chuẩn Bát Tràng.',
            verifiedPurchase: true,
            createdAt: '2026-11-10T10:00:00Z',
          },
        ],
      },
    };
  }
  if (p.startsWith('/api/v1/recommendations/')) {
    return { status: 200, body: { success: true, data: MOCK_PRODUCTS.slice(1) } };
  }
  if (p === '/api/v1/guide/profile') {
    return {
      status: 200,
      body: {
        success: true,
        data: {
          id: 1,
          userId: 88,
          fullName: 'Trần Văn Hướng',
          email: 'guide@heritage.vn',
          licenseNumber: 'HDV-102938',
          licenseType: 'INTERNATIONAL',
          spokenLanguages: 'Tiếng Việt, English',
          referralCode: 'HDV-TRANHUONG',
          tier: 'GOLD',
          commissionBonusRate: 8,
          totalSalesGmv: 125000000,
          totalCommissionEarned: 10000000,
          availableBalance: 6500000,
          pendingCommissionBalance: 3500000,
          status: 'ACTIVE',
        },
      },
    };
  }
  if (p === '/api/v1/guide/stats') {
    return {
      status: 200,
      body: {
        success: true,
        data: {
          totalSessions: 14,
          activeSessions: 2,
          totalVisitorsServed: 210,
          totalSalesGmv: 125000000,
          totalCommissionEarned: 10000000,
          availableBalance: 6500000,
          pendingCommissionBalance: 3500000,
          tier: 'GOLD',
          commissionBonusRate: 8,
        },
      },
    };
  }
  if (p === '/api/v1/guide/sessions' && method === 'POST') {
    return {
      status: 200,
      body: {
        success: true,
        data: {
          id: 99,
          tourGuideId: 1,
          groupCode: 'TEST-GROUP-99',
          tourName: 'Đoàn Tham Quan Di Sản',
          visitorCount: 12,
          targetLanguage: 'VI',
          activeFrom: '2026-12-05T08:00:00Z',
          activeTo: '2026-12-05T20:00:00Z',
          qrCodeUrl: '',
          status: 'ACTIVE',
          createdAt: '2026-12-05T08:00:00Z',
        },
      },
    };
  }
  if (p.startsWith('/api/v1/guide/sessions')) {
    return {
      status: 200,
      body: {
        success: true,
        data: [
          {
            id: 1,
            tourGuideId: 1,
            groupCode: 'TEST-GROUP',
            tourName: 'Hành Trình Di Sản Bát Tràng',
            visitorCount: 18,
            targetLanguage: 'VI',
            activeFrom: '2026-12-05T08:00:00Z',
            activeTo: '2026-12-05T20:00:00Z',
            qrCodeUrl: '',
            status: 'ACTIVE',
            createdAt: '2026-12-05T08:00:00Z',
          },
        ],
      },
    };
  }
  if (p === '/api/v1/villages/me') {
    return { status: 200, body: { success: true, data: MOCK_VILLAGES[0] } };
  }
  if (p === '/api/v1/villages/statistics') {
    return {
      status: 200,
      body: {
        success: true,
        data: {
          villageId: 1,
          villageName: 'Làng Gốm Bát Tràng',
          totalArtisans: 28,
          approvedArtisans: 24,
          pendingArtisans: 4,
          coverageRadiusMeters: 2500,
          verificationStatus: 'VERIFIED',
        },
      },
    };
  }
  if (p === '/api/v1/villages/artisans') {
    return {
      status: 200,
      body: {
        success: true,
        data: [
          {
            id: 1,
            user: {
              id: 1,
              username: 'artisan_bui',
              email: 'artisan@heritage.vn',
              phone: '0912345678',
              fullName: 'Bùi Hoài Nam',
              role: 'ARTISAN',
              status: 'ACTIVE',
            },
            craftVillage: { id: 1, name: 'Làng Gốm Bát Tràng', province: 'Hà Nội', craftType: 'CERAMIC' },
            title: 'Nghệ Nhân Ưu Tú',
            specialtySkills: 'Men rạn cổ, vuốt tay',
            experienceYears: 45,
            workshopAddress: 'Xóm 3, Bát Tràng, Gia Lâm',
            verificationStatus: 'APPROVED',
            managedByVillageAdmin: false,
            createdAt: '2026-10-01T08:00:00Z',
          },
        ],
      },
    };
  }
  if (p === '/api/v1/admin/villages/pending') {
    return {
      status: 200,
      body: {
        success: true,
        data: [
          {
            id: 10,
            name: 'Làng Mây Tre Đan Phú Vinh',
            slug: 'lang-may-tre-dan-phu-vinh',
            craftType: 'BAMBOO_RATTAN',
            region: 'Đồng Bằng Sông Hồng',
            province: 'Chương Mỹ, Hà Nội',
            historicalSummary: 'Làng nghề đan lát mây tre thủ công hơn 400 năm tuổi.',
            latitude: 20.8921,
            longitude: 105.6881,
            verificationStatus: 'PENDING',
            createdAt: '2026-12-01T08:00:00Z',
          },
        ],
      },
    };
  }
  if (p === '/api/v1/admin/passports/anomalies') {
    return {
      status: 200,
      body: {
        success: true,
        data: [
          {
            passportCode: 'VN-BT882194',
            productName: 'Bình Hút Lộc Men Rạn Cổ Bát Tràng',
            villageName: 'Làng Gốm Bát Tràng',
            artisanName: 'Bùi Hoài Nam',
            status: 'FLAGGED_ANOMALY',
            anomalyReason: 'Quét tại Hà Nội và TP.HCM cách nhau 1.650 km trong 2 phút',
            lastScanLocation: 'Quận 1, TP. Hồ Chí Minh',
            distanceKm: 1650,
            velocityKmh: 49500,
            detectedAt: '2026-12-05T10:00:00Z',
          },
        ],
      },
    };
  }
  if (p === '/api/v1/users') {
    return {
      status: 200,
      body: {
        success: true,
        data: {
          content: [
            {
              id: 1,
              username: 'SUPER_ADMIN_ROOT',
              fullName: 'Cục Quản Lý Di Sản Quốc Gia',
              email: 'superadmin@heritage.vn',
              phone: '0901112233',
              role: 'SUPER_ADMIN',
              status: 'ACTIVE',
              unitCode: 'CUC_DI_SAN',
              unitName: 'Bộ Văn Hóa, Thể Thao & Du Lịch',
            },
          ],
          totalElements: 1,
        },
      },
    };
  }
  if (p.startsWith('/api/v1/artisan/orders')) {
    return {
      status: 200,
      body: {
        success: true,
        data: [
          {
            orderId: 501,
            orderCode: 'DH-2026-0501',
            customerName: 'Nguyễn Minh Quân',
            shippingAddress: 'Hoàn Kiếm, Hà Nội',
            totalAmount: 4850000,
            artisanPayout: 4462000,
            shippingStatus: 'CRAFTING',
            paymentStatus: 'PAID',
            escrowStatus: 'HELD_IN_ESCROW',
            items: [],
            createdAt: '2026-12-04T09:00:00Z',
          },
        ],
      },
    };
  }
  if (p === '/api/v1/artisan/wallet') {
    return {
      status: 200,
      body: {
        success: true,
        data: {
          artisanId: 1,
          artisanName: 'Bùi Hoài Nam',
          availableBalance: 12450000,
          escrowBalance: 4462000,
          totalWithdrawn: 35000000,
          transactions: [
            {
              id: 1,
              amount: 4462000,
              transactionType: 'ESCROW_RELEASE',
              status: 'COMPLETED',
              txReference: 'ESC-2026-0091',
              note: 'Giải ngân đơn hàng Bình Hút Lộc',
              createdAt: '2026-12-02T14:00:00Z',
            },
          ],
        },
      },
    };
  }
  if (p === '/api/v1/commissions/artisan') {
    return {
      status: 200,
      body: {
        success: true,
        data: [
          {
            id: 101,
            commissionCode: 'BESPOKE-2026-01',
            customerName: 'Trần Minh Quân',
            customerPhone: '0912345678',
            productName: 'Độc Bình Men Lam Vẽ Vàng 24K',
            customDimensions: 'Cao 68cm x Đường kính bụng 32cm',
            engravingText: 'Phúc Lộc Thọ Khang Ninh',
            glazeColor: 'Men Lam Cổ',
            estimatedBudget: 18500000,
            status: 'PENDING_QUOTE',
            createdAt: '2026-12-03T10:00:00Z',
          },
        ],
      },
    };
  }
  if (p.startsWith('/api/v1/orders/my-orders')) {
    return { status: 200, body: { success: true, data: [] } };
  }
  if (p.startsWith('/api/v1/products/artisan/')) {
    return { status: 200, body: { success: true, data: MOCK_PRODUCTS.slice(0, 2) } };
  }
  return { status: 200, body: { success: true, data: [] } };
}

// ============================================================================
// Minimal Chrome DevTools Protocol (CDP) Client over Node 22 WebSocket
// ============================================================================

class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.nextId = 0;
    this.pending = new Map();
    this.listeners = new Map();
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = (err) => reject(new Error(`CDP WebSocket error: ${err.message || 'unknown'}`));
    });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject, method } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${method}: ${msg.error.message} (${msg.error.code})`));
        else resolve(msg.result);
      } else if (msg.method) {
        const list = this.listeners.get(msg.method);
        if (list) {
          for (const fn of list) fn(msg.params);
        }
      }
    };
  }

  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++this.nextId;
      this.pending.set(id, { resolve, reject, method });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(
        res.exceptionDetails.exception?.description ||
          res.exceptionDetails.text ||
          'Runtime.evaluate exception'
      );
    }
    return res.result?.value;
  }

  close() {
    try {
      this.ws?.close();
    } catch {
      // ignore
    }
  }
}

// ============================================================================
// Route Inspection & DOM Assertions
// ============================================================================

const PUBLIC_ROUTES = [
  '/',
  '/shop',
  '/products/binh-hut-loc-men-ran-bat-trang',
  '/passport/VN-BT882194',
  '/heritage-map',
  '/community',
  '/stories/nghe-gom-bat-trang',
  '/auth',
  '/g/TEST-GROUP',
];

const PROTECTED_ROUTES = [
  { route: '/artisan', role: 'ARTISAN' },
  { route: '/village', role: 'VILLAGE_ADMIN' },
  { route: '/admin', role: 'SUPER_ADMIN' },
  { route: '/guide', role: 'TOUR_GUIDE' },
];

const VIEWPORTS = [
  { name: 'desktop-1280', width: 1280, height: 800, mobile: false, scale: 1 },
  { name: 'desktop-1440', width: 1440, height: 900, mobile: false, scale: 1 },
  { name: 'mobile-375', width: 375, height: 812, mobile: true, scale: 2 },
];

async function setViewport(cdp, vp) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: vp.width,
    height: vp.height,
    deviceScaleFactor: vp.scale,
    mobile: vp.mobile,
  });
  await cdp.send('Emulation.setTouchEmulationEnabled', {
    enabled: vp.mobile,
    maxTouchPoints: vp.mobile ? 5 : 1,
  });
}

async function seedRoleAndNavigate(cdp, baseUrl, route, role) {
  if (role) {
    const roleProfiles = {
      TOUR_GUIDE: { fullName: 'Trần Văn Hướng (HDV Quốc Tế)', villageName: 'Việt Nam', villageId: 1, tourGuideId: 1, referralCode: 'HDV-TRANHUONG', userId: 88 },
      ARTISAN: { fullName: 'Nghệ Nhân Ưu Tú Trần Độ', villageName: 'Làng Gốm Bát Tràng', villageId: 1, artisanId: 1, userId: 1 },
      VILLAGE_ADMIN: { fullName: 'Nguyễn Văn Hùng (Trưởng Ban Quản Lý)', villageName: 'Làng Gốm Bát Tràng', villageId: 1, userId: 2 },
      SUPER_ADMIN: { fullName: 'Cục Di Sản Văn Hóa Quốc Gia', villageName: 'Toàn Quốc', villageId: 0, userId: 99 },
    };
    const prof = roleProfiles[role] || { fullName: 'Người Dùng Di Sản', villageName: 'Việt Nam', villageId: 1, userId: 3 };
    const authUser = {
      token: 'dev-token',
      tokenType: 'Bearer',
      userId: prof.userId,
      email: `${role.toLowerCase()}@heritage.vn`,
      phone: '0912345678',
      fullName: prof.fullName,
      role,
      status: 'ACTIVE',
      villageId: prof.villageId,
      villageName: prof.villageName,
      artisanId: prof.artisanId,
      tourGuideId: prof.tourGuideId,
      referralCode: prof.referralCode,
    };
    await cdp.evaluate(`(() => {
      localStorage.setItem('devRole', ${JSON.stringify(role)});
      localStorage.setItem('token', 'dev-token');
      localStorage.setItem('userId', ${JSON.stringify(String(prof.userId))});
      localStorage.setItem('auth_user', ${JSON.stringify(JSON.stringify(authUser))});
    })()`);
  } else {
    await cdp.evaluate(`(() => {
      localStorage.removeItem('devRole');
      localStorage.removeItem('auth_user');
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
    })()`);
  }
  await cdp.send('Page.navigate', { url: `${baseUrl}${route}` });
  await sleep(1400);
  await cdp.evaluate(`(async () => {
    const deadline = Date.now() + 6000;
    while (Date.now() < deadline) {
      const root = document.getElementById('root');
      const isGlobalSkeleton = Boolean(document.querySelector('[role="status"][aria-live="polite"].min-h-screen'));
      if (root && root.innerHTML.length > 200 && !isGlobalSkeleton) break;
      await new Promise(r => setTimeout(r, 150));
    }
    for (const img of document.querySelectorAll('img[loading="lazy"]')) {
      img.loading = 'eager';
    }
    const maxScroll = document.documentElement.scrollHeight;
    for (let y = 0; y <= maxScroll; y += 700) {
      window.scrollTo(0, y);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    }
    window.scrollTo(0, 0);
    const waiting = Array.from(document.images).filter(i => !i.classList.contains('leaflet-tile') && !i.complete);
    await Promise.race([
      Promise.all(waiting.map(i => new Promise(r => {
        i.addEventListener('load', r, { once: true });
        i.addEventListener('error', r, { once: true });
      }))),
      new Promise(r => setTimeout(r, 5000))
    ]);
    await new Promise(r => setTimeout(r, 200));
    if (document.fonts) await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
  })()`);
}

function inspectCurrentPageDom() {
  return `(() => {
    const root = document.getElementById('root');
    const rootHtmlLen = root ? root.innerHTML.length : 0;
    const text = (document.body?.innerText || '').trim();
    const overflowX = document.documentElement.scrollWidth > window.innerWidth;
    const scrollWidth = document.documentElement.scrollWidth;
    const innerWidth = window.innerWidth;

    const brokenImages = [];
    for (const img of Array.from(document.querySelectorAll('img'))) {
      if (img.classList.contains('leaflet-tile')) continue;
      const rect = img.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0 && img.closest('[aria-hidden="true"]')) continue;
      if (!img.complete || img.naturalWidth === 0) {
        brokenImages.push({ src: img.getAttribute('src') || '', alt: img.getAttribute('alt') || '' });
      }
    }

    const blueButtons = [];
    const clickableEls = document.querySelectorAll('button, [role="button"], a, input[type="submit"], input[type="button"]');
    for (const el of Array.from(clickableEls)) {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      const cs = getComputedStyle(el);
      const colors = [cs.backgroundColor, cs.color, cs.borderTopColor, cs.borderBottomColor];
      if (colors.some(c => c && c.includes('22, 119, 255'))) {
        blueButtons.push({
          tag: el.tagName.toLowerCase(),
          text: (el.textContent || '').trim().slice(0, 60),
          bg: cs.backgroundColor,
          color: cs.color,
        });
      }
    }

    const tahomaHits = [];
    if (document.querySelector('[class*="font-tahoma"]')) {
      tahomaHits.push('class:font-tahoma');
    }
    for (const el of Array.from(document.querySelectorAll('body, h1, h2, h3, button, input, label, p, span')).slice(0, 200)) {
      const ff = getComputedStyle(el).fontFamily || '';
      if (/tahoma/i.test(ff)) {
        tahomaHits.push(el.tagName.toLowerCase() + ':' + ff.slice(0, 40));
        break;
      }
    }

    const emojiRe = /(?![©®™‼⁉←-⇿])\\p{Extended_Pictographic}/u;
    const starBannedRe = /[★⭐]/u;
    const emojiHits = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const val = (node.nodeValue || '').trim();
      if (!val) continue;
      const parentTag = node.parentElement?.tagName?.toLowerCase();
      if (parentTag === 'script' || parentTag === 'style') continue;
      if (emojiRe.test(val) || starBannedRe.test(val)) {
        emojiHits.push(val.slice(0, 50));
        if (emojiHits.length >= 5) break;
      }
    }

    return {
      pathname: window.location.pathname + window.location.search,
      rootHtmlLen,
      textLen: text.length,
      overflowX,
      scrollWidth,
      innerWidth,
      brokenImages,
      blueButtons,
      tahomaHits,
      emojiHits,
    };
  })()`;
}

// ============================================================================
// Interactive Flow Checks (SPEC.md §5)
// ============================================================================

async function runInteractiveFlows(cdp, baseUrl, opts, setReviewsMockMode) {
  const flowResults = [];

  // Flow 1: Landing craft card -> /shop?category=... filter applied
  {
    const name = 'Interactive: Landing craft card -> /shop?category=...';
    try {
      await setViewport(cdp, VIEWPORTS[0]);
      await seedRoleAndNavigate(cdp, baseUrl, '/', null);
      const clicked = await cdp.evaluate(`(() => {
        const btns = Array.from(document.querySelectorAll('button, a'));
        const card = btns.find(el => /Khám phá tác phẩm/i.test(el.textContent || ''));
        if (!card) return false;
        card.scrollIntoView({ block: 'center' });
        card.click();
        return true;
      })()`);
      if (!clicked) throw new Error('Could not find craft card trigger on /');
      await sleep(1000);
      const navState = await cdp.evaluate(`(() => ({
        pathname: window.location.pathname,
        search: window.location.search,
        hasCatalogCards: document.querySelectorAll('[class*="grid"] button, [class*="grid"] a, article').length > 0,
      }))()`);
      if (!/^\/(shop|products)/.test(navState.pathname)) {
        throw new Error(`Expected /shop or /products, got ${navState.pathname}${navState.search}`);
      }
      if (!/[?&]category=/.test(navState.search)) {
        throw new Error(`Expected ?category= query param after clicking craft card, got ${navState.pathname}${navState.search}`);
      }
      flowResults.push({ name, pass: true, detail: `${navState.pathname}${navState.search}` });
    } catch (e) {
      flowResults.push({ name, pass: false, detail: e.message });
    }
  }

  // Flow 2: /stories/nghe-gom-bat-trang auto-opens article matching slug
  {
    const name = 'Interactive: /stories/:slug opens matching story';
    try {
      await setViewport(cdp, VIEWPORTS[0]);
      await seedRoleAndNavigate(cdp, baseUrl, '/stories/nghe-gom-bat-trang', null);
      await sleep(800);
      const storyCheck = await cdp.evaluate(`(() => {
        const bodyText = document.body.innerText || '';
        const hasTitle = /vuốt tay|men rạn cổ Bát Tràng/i.test(bodyText);
        const hasDialogOrArticle = Boolean(document.querySelector('[role="dialog"], article'));
        return { hasTitle, hasDialogOrArticle };
      })()`);
      if (!storyCheck.hasTitle) {
        throw new Error('Expected story title matching slug "nghe-gom-bat-trang" to render');
      }
      flowResults.push({ name, pass: true, detail: 'Story detail matched slug' });
    } catch (e) {
      flowResults.push({ name, pass: false, detail: e.message });
    }
  }

  // Flow 3: HeritageModal (56px BHTT header, 8px radius, Tab focus trap, Esc close, dirty confirm z-[10010])
  {
    const name = 'Interactive: HeritageModal BHTT 56px / 8px / Tab trap / Esc / z-[10010] dirty confirm';
    try {
      await setViewport(cdp, VIEWPORTS[0]);
      await seedRoleAndNavigate(cdp, baseUrl, '/guide', 'TOUR_GUIDE');
      const opened = await cdp.evaluate(`(() => {
        const btn = Array.from(document.querySelectorAll('button')).find(b => /tạo mã đoàn/i.test(b.textContent || ''));
        if (!btn) return false;
        btn.click();
        return true;
      })()`);
      if (!opened) throw new Error('Could not find "Tạo mã đoàn" button on /guide');
      await sleep(400);

      const modalMetrics = await cdp.evaluate(`(() => {
        const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
        if (!dialog) return null;
        const panel = dialog.querySelector('[tabindex="-1"]') || dialog.firstElementChild;
        const header = Array.from(dialog.querySelectorAll('div')).find(d => /BHTT/.test(d.textContent || '') && d.getBoundingClientRect().height >= 48 && d.getBoundingClientRect().height <= 64);
        const panelStyle = panel ? getComputedStyle(panel) : null;
        const headerRect = header ? header.getBoundingClientRect() : null;
        return {
          hasDialog: true,
          headerHeight: headerRect ? Math.round(headerRect.height) : 0,
          hasBhtt: header ? /BHTT/.test(header.textContent || '') : false,
          borderRadius: panelStyle ? panelStyle.borderRadius : '',
        };
      })()`);
      if (!modalMetrics?.hasDialog) throw new Error('HeritageModal [role="dialog"][aria-modal="true"] did not open');
      if (!modalMetrics.hasBhtt || modalMetrics.headerHeight < 55 || modalMetrics.headerHeight > 57) {
        throw new Error(`Expected 56px BHTT header, got height=${modalMetrics.headerHeight} hasBhtt=${modalMetrics.hasBhtt}`);
      }
      if (modalMetrics.borderRadius !== '8px') {
        throw new Error(`Expected 8px modal border-radius, got ${modalMetrics.borderRadius}`);
      }

      // Clean Esc closes immediately (poll up to 1200ms for Framer Motion AnimatePresence exit)
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      let stillOpenAfterCleanEsc = true;
      for (let i = 0; i < 12; i++) {
        await sleep(100);
        stillOpenAfterCleanEsc = await cdp.evaluate(`Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'))`);
        if (!stillOpenAfterCleanEsc) break;
      }
      if (stillOpenAfterCleanEsc) throw new Error('Expected clean HeritageModal to close on Esc');

      // Reopen, dirty the first input, test Tab focus trap + Esc dirty confirm at z-[10010]
      await cdp.evaluate(`(() => {
        const btn = Array.from(document.querySelectorAll('button')).find(b => /tạo mã đoàn/i.test(b.textContent || ''));
        btn?.click();
      })()`);
      await sleep(350);

      // Focus input and type via Input.insertText / React-safe setter
      await cdp.evaluate(`(() => {
        const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
        const input = dialog?.querySelector('input:not([type="hidden"]):not([disabled])');
        if (!input) throw new Error('No input inside HeritageModal');
        input.focus();
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
        setter.call(input, 'Đoàn Di Sản Test Dirty');
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      })()`);
      await sleep(150);

      // Tab loop check: press Tab 8 times and assert activeElement remains inside [role="dialog"]
      for (let t = 0; t < 8; t++) {
        await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        await sleep(30);
        const inside = await cdp.evaluate(`(() => {
          const d = document.querySelector('[role="dialog"][aria-modal="true"]');
          return Boolean(d && d.contains(document.activeElement));
        })()`);
        if (!inside) throw new Error(`Tab focus escaped HeritageModal at step ${t + 1}`);
      }

      // Press Esc when dirty -> internal confirm alertdialog at z-[10010]
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await sleep(250);
      const dirtyConfirm = await cdp.evaluate(`(() => {
        const ad = document.querySelector('[role="alertdialog"][aria-modal="true"]');
        if (!ad) return null;
        const z = Number(getComputedStyle(ad).zIndex || 0);
        return { zIndex: z, text: (ad.textContent || '').trim() };
      })()`);
      if (!dirtyConfirm || dirtyConfirm.zIndex < 10010) {
        throw new Error(`Expected dirty confirm [role="alertdialog"] at zIndex >= 10010, got ${JSON.stringify(dirtyConfirm)}`);
      }

      flowResults.push({ name, pass: true, detail: `header=${modalMetrics.headerHeight}px radius=${modalMetrics.borderRadius} confirmZ=${dirtyConfirm.zIndex}` });
    } catch (e) {
      flowResults.push({ name, pass: false, detail: e.message });
    }
  }

  // Flow 4: /admin at 375x812 mobile sidebar drawer toggle opens & closes without overflow
  {
    const name = 'Interactive: /admin mobile (375x812) sidebar drawer toggle';
    try {
      await setViewport(cdp, VIEWPORTS[2]);
      await seedRoleAndNavigate(cdp, baseUrl, '/admin', 'SUPER_ADMIN');
      const initialOverflow = await cdp.evaluate(`document.documentElement.scrollWidth > window.innerWidth`);
      if (initialOverflow) throw new Error('Horizontal overflow on /admin 375x812 before opening drawer');

      const opened = await cdp.evaluate(`(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const toggle = btns.find(b => {
          const r = b.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return false;
          const label = (b.getAttribute('aria-label') || b.getAttribute('title') || b.textContent || '').toLowerCase();
          return /menu|trình đơn|sidebar|điều hướng|mở danh mục|bảng điều khiển/i.test(label);
        });
        if (!toggle) return false;
        toggle.click();
        return true;
      })()`);
      if (!opened) throw new Error('No visible mobile sidebar drawer toggle button found on /admin at 375x812');
      await sleep(350);

      const openState = await cdp.evaluate(`(() => {
        const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
        const aside = dialog ? (dialog.querySelector('aside') || dialog) : null;
        const r = aside ? aside.getBoundingClientRect() : null;
        return {
          hasDialog: Boolean(dialog),
          visible: Boolean(r && r.width > 100 && r.left >= -2 && r.right <= 380),
          overflow: document.documentElement.scrollWidth > window.innerWidth,
        };
      })()`);
      if (!openState.visible || openState.overflow) {
        throw new Error(`Admin mobile drawer invalid state: ${JSON.stringify(openState)}`);
      }

      // Close via close button or Escape
      await cdp.evaluate(`(() => {
        const closeBtn = Array.from(document.querySelectorAll('button')).find(b => /đóng|close/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '')));
        if (closeBtn) closeBtn.click();
      })()`);
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      await sleep(300);

      if (opts.screenshotsDir) {
        const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(opts.screenshotsDir, 'admin-375x812.png'), Buffer.from(shot.data, 'base64'));
      }
      flowResults.push({ name, pass: true, detail: 'Mobile sidebar drawer toggled cleanly with 0 overflow' });
    } catch (e) {
      flowResults.push({ name, pass: false, detail: e.message });
    }
  }

  // Flow 5: /heritage-map mobile 2-finger gesture tooltip
  {
    const name = 'Interactive: /heritage-map mobile 2-finger gesture tooltip';
    try {
      await setViewport(cdp, VIEWPORTS[2]);
      await seedRoleAndNavigate(cdp, baseUrl, '/heritage-map', null);
      const box = await cdp.evaluate(`(() => {
        const el = document.querySelector('.leaflet-container');
        if (!el) return null;
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
      })()`);
      if (!box) throw new Error('Leaflet map container not rendered on /heritage-map');
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: box.x, y: box.y, id: 1 }],
      });
      await sleep(200);
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      });
      const hasTooltip = await cdp.evaluate(`(document.body.innerText || '').includes('Dùng 2 ngón tay để di chuyển bản đồ')`);
      if (!hasTooltip) {
        throw new Error('Expected 2-finger gesture tooltip "Dùng 2 ngón tay để di chuyển bản đồ" on single-finger touch');
      }
      flowResults.push({ name, pass: true, detail: 'Tooltip rendered on single-finger touch' });
    } catch (e) {
      flowResults.push({ name, pass: false, detail: e.message });
    }
  }

  // Flow 6: /products/binh-hut-loc-men-ran-bat-trang ArtworkMagnifier, reviews (paged & raw array) & /passport/VN-BT882194 ErrorBoundary safety
  {
    const name = 'Interactive: Product ArtworkMagnifier, reviews (paged & raw []) & Passport 3D safety';
    try {
      await setViewport(cdp, VIEWPORTS[0]);
      setReviewsMockMode('paged');
      await seedRoleAndNavigate(cdp, baseUrl, '/products/binh-hut-loc-men-ran-bat-trang', null);
      const pdpPagedOk = await cdp.evaluate(`(() => {
        const txt = document.body.innerText || '';
        const imgs = Array.from(document.querySelectorAll('img')).filter(i => i.complete && i.naturalWidth > 0);
        const hasErrorBoundary = /Đã xảy ra sự cố|Something went wrong|Tải lại trang/i.test(txt);
        return imgs.length > 0 && /Bình Hút Lộc/i.test(txt) && !hasErrorBoundary;
      })()`);
      if (!pdpPagedOk) throw new Error('ProductDetailPage failed in paged reviews mode or hit ErrorBoundary');

      // Regression: raw array [] reviews payload must not crash ProductDetailPage
      setReviewsMockMode('raw-array');
      await seedRoleAndNavigate(cdp, baseUrl, '/products/binh-hut-loc-men-ran-bat-trang', null);
      const pdpRawOk = await cdp.evaluate(`(() => {
        const txt = document.body.innerText || '';
        const hasErrorBoundary = /Đã xảy ra sự cố|Something went wrong|Tải lại trang/i.test(txt);
        return /Bình Hút Lộc/i.test(txt) && !hasErrorBoundary;
      })()`);
      setReviewsMockMode('paged');
      if (!pdpRawOk) throw new Error('ProductDetailPage crashed or hit ErrorBoundary when /reviews returned raw []');

      await seedRoleAndNavigate(cdp, baseUrl, '/passport/VN-BT882194', null);
      const passportOk = await cdp.evaluate(`(() => {
        const txt = document.body.innerText || '';
        return /VN-BT882194/.test(txt) && !/Đã xảy ra sự cố|Something went wrong|Uncaught/i.test(txt);
      })()`);
      if (!passportOk) throw new Error('PassportDetailPage failed to render VN-BT882194 safely');
      flowResults.push({ name, pass: true, detail: 'ProductDetail (paged + raw []) + Passport rendered cleanly' });
    } catch (e) {
      setReviewsMockMode('paged');
      flowResults.push({ name, pass: false, detail: e.message });
    }
  }

  // Flow 7: / at 375x812 — SHA-256 stat box value must not overlap its sublabel
  {
    const name = 'Regression: / (375x812) SHA-256 stat box value does not overlap sublabel';
    try {
      await setViewport(cdp, VIEWPORTS[2]);
      await seedRoleAndNavigate(cdp, baseUrl, '/', null);
      const statCheck = await cdp.evaluate(`(() => {
        const spans = Array.from(document.querySelectorAll('span, div, p, strong'));
        const valEl = spans.find(el => (el.textContent || '').trim() === 'SHA-256' && el.children.length === 0);
        if (!valEl) return { found: false };
        const card = valEl.parentElement;
        const subEl = card ? Array.from(card.children).find(c => c !== valEl && (c.textContent || '').trim().length > 0) : null;
        if (!subEl) return { found: false };
        const valRect = valEl.getBoundingClientRect();
        const subRect = subEl.getBoundingClientRect();
        return {
          found: true,
          valBottom: Math.round(valRect.bottom * 10) / 10,
          subTop: Math.round(subRect.top * 10) / 10,
          valScrollHeight: valEl.scrollHeight,
          valClientHeight: valEl.clientHeight,
          subText: (subEl.textContent || '').trim(),
        };
      })()`);
      if (!statCheck.found) throw new Error('Could not find SHA-256 stat box on / at 375x812');
      if (statCheck.valBottom > statCheck.subTop + 2) {
        throw new Error(
          `SHA-256 value overlaps sublabel "${statCheck.subText}" (valBottom=${statCheck.valBottom} > subTop=${statCheck.subTop})`
        );
      }
      flowResults.push({
        name,
        pass: true,
        detail: `valBottom=${statCheck.valBottom} <= subTop=${statCheck.subTop}`,
      });
    } catch (e) {
      flowResults.push({ name, pass: false, detail: e.message });
    }
  }

  // Flow 8: /community at 375x812 — 3 tab buttons must not wrap excessively (height <= 64px)
  {
    const name = 'Regression: /community (375x812) 3 tab buttons height <= 64px';
    try {
      await setViewport(cdp, VIEWPORTS[2]);
      await seedRoleAndNavigate(cdp, baseUrl, '/community', null);
      const tabCheck = await cdp.evaluate(`(() => {
        const tabs = Array.from(document.querySelectorAll('button')).filter(b =>
          /Tour và Workshop|Gây quỹ Bảo tồn|Tạp chí Di sản/i.test(b.textContent || '')
        );
        return tabs.map(t => ({
          text: (t.textContent || '').trim().replace(/\\s+/g, ' '),
          height: Math.round(t.getBoundingClientRect().height * 10) / 10,
        }));
      })()`);
      if (tabCheck.length !== 3) {
        throw new Error(`Expected 3 community tab buttons, found ${tabCheck.length}`);
      }
      const oversized = tabCheck.filter((t) => t.height > 64);
      if (oversized.length > 0) {
        throw new Error(
          `Community tab(s) wrapped excessively (>64px): ${oversized.map((t) => `${t.text}=${t.height}px`).join(', ')}`
        );
      }
      flowResults.push({
        name,
        pass: true,
        detail: tabCheck.map((t) => `${t.height}px`).join(', '),
      });
    } catch (e) {
      flowResults.push({ name, pass: false, detail: e.message });
    }
  }

  return flowResults;
}

// ============================================================================
// Main Runner
// ============================================================================

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const chromePath = findBrowserExecutable();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rnd-cdp-'));
  if (opts.screenshotsDir) {
    fs.mkdirSync(opts.screenshotsDir, { recursive: true });
  }

  let previewProc = null;
  let browserProc = null;
  let cdp = null;

  const baseUrl = opts.baseUrl || `http://127.0.0.1:${opts.port}`;

  try {
    if (!opts.baseUrl) {
      const viteBin = path.join(FE_DIR, 'node_modules', '.bin', process.platform === 'win32' ? 'vite.cmd' : 'vite');
      if (!fs.existsSync(viteBin)) {
        throw new Error(`Vite executable not found at ${viteBin}. Run npm install in d:\\RND\\fe first.`);
      }
      previewProc = spawn(
        process.platform === 'win32' ? 'cmd.exe' : viteBin,
        process.platform === 'win32'
          ? ['/c', viteBin, 'preview', '--host', '127.0.0.1', '--port', String(opts.port), '--strictPort']
          : ['preview', '--host', '127.0.0.1', '--port', String(opts.port), '--strictPort'],
        { cwd: FE_DIR, stdio: ['ignore', 'pipe', 'pipe'] }
      );
      const up = await waitForHttp(`${baseUrl}/`, 15000);
      if (!up) throw new Error(`vite preview failed to listen on ${baseUrl}`);
    }

    browserProc = spawn(
      chromePath,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        `--remote-debugging-port=${opts.cdpPort}`,
        `--user-data-dir=${userDataDir}`,
        'about:blank',
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );

    const cdpReady = await waitForHttp(`http://127.0.0.1:${opts.cdpPort}/json/version`, 15000);
    if (!cdpReady) throw new Error(`Headless browser CDP failed on port ${opts.cdpPort}`);

    const targets = await (await fetch(`http://127.0.0.1:${opts.cdpPort}/json/list`)).json();
    const target = targets.find((t) => t.type === 'page') || targets[0];
    cdp = new CdpClient(target.webSocketDebuggerUrl);
    await cdp.connect();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    await cdp.send('Log.enable');
    await cdp.send('Fetch.enable', {
      patterns: [
        { urlPattern: `${baseUrl}/api/*`, requestStage: 'Request' },
        { urlPattern: 'https://*.tile.openstreetmap.org/*', requestStage: 'Request' },
        { urlPattern: 'https://*.google.com/vt/*', requestStage: 'Request' },
        { urlPattern: 'https://*.basemaps.cartocdn.com/*', requestStage: 'Request' },
      ],
    });

    let apiMode = 'mock'; // 'mock' | 'offline'
    let reviewsMockMode = 'paged'; // 'paged' | 'raw-array'
    cdp.on('Fetch.requestPaused', async (params) => {
      const { requestId, request } = params;
      try {
        if (request.url.includes('/api/')) {
          if (request.method === 'OPTIONS') {
            await cdp.send('Fetch.fulfillRequest', {
              requestId,
              responseCode: 204,
              responseHeaders: [{ name: 'Access-Control-Allow-Origin', value: '*' }],
            });
            return;
          }
          if (apiMode === 'offline') {
            await cdp.send('Fetch.fulfillRequest', {
              requestId,
              responseCode: 503,
              responseHeaders: [{ name: 'Content-Type', value: 'application/json; charset=utf-8' }],
              body: Buffer.from(
                JSON.stringify({ success: false, message: 'Service Unavailable (Offline Test)' })
              ).toString('base64'),
            });
            return;
          }
          if (
            reviewsMockMode === 'raw-array' &&
            /\/api\/v1\/public\/products\/\d+\/reviews$/.test(new URL(request.url).pathname)
          ) {
            await cdp.send('Fetch.fulfillRequest', {
              requestId,
              responseCode: 200,
              responseHeaders: [{ name: 'Content-Type', value: 'application/json; charset=utf-8' }],
              body: Buffer.from(JSON.stringify([])).toString('base64'),
            });
            return;
          }
          const mocked = buildMockResponse(request.url, request.method);
          await cdp.send('Fetch.fulfillRequest', {
            requestId,
            responseCode: mocked.status,
            responseHeaders: [{ name: 'Content-Type', value: 'application/json; charset=utf-8' }],
            body: Buffer.from(JSON.stringify(mocked.body)).toString('base64'),
          });
          return;
        }
        // Offline map tiles: return 1x1 valid transparent PNG so Leaflet renders without DNS error
        await cdp.send('Fetch.fulfillRequest', {
          requestId,
          responseCode: 200,
          responseHeaders: [{ name: 'Content-Type', value: 'image/png' }],
          body: ONE_BY_ONE_PNG_BASE64,
        });
      } catch {
        try {
          await cdp.send('Fetch.continueRequest', { requestId });
        } catch {
          // request already resolved/aborted
        }
      }
    });

    // Event collectors reset per route check
    let exceptions = [];
    let consoleErrors = [];
    let httpErrors = [];

    cdp.on('Runtime.exceptionThrown', (p) => {
      exceptions.push(
        p.exceptionDetails?.exception?.description ||
          p.exceptionDetails?.text ||
          'Uncaught exception'
      );
    });
    cdp.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error') {
        consoleErrors.push((p.args || []).map((a) => a.value ?? a.description ?? '').join(' '));
      }
    });
    cdp.on('Network.responseReceived', (p) => {
      const status = p.response?.status;
      const url = p.response?.url || '';
      if (status >= 400 && !url.includes('/api/')) {
        httpErrors.push(`${status} ${url}`);
      }
    });

    // Prime origin for localStorage operations
    await cdp.send('Page.navigate', { url: `${baseUrl}/` });
    await sleep(600);

    const routeChecks = [];
    const modes = opts.offlineOnly ? ['offline'] : opts.skipOffline ? ['mock'] : ['mock', 'offline'];

    for (const mode of modes) {
      apiMode = mode;
      const viewportsForMode = mode === 'offline' ? [VIEWPORTS[0], VIEWPORTS[2]] : VIEWPORTS;
      const routesForMode = [
        ...PUBLIC_ROUTES.map((r) => ({ route: r, role: null })),
        ...PROTECTED_ROUTES,
      ];

      for (const vp of viewportsForMode) {
        await setViewport(cdp, vp);
        for (const item of routesForMode) {
          exceptions = [];
          consoleErrors = [];
          httpErrors = [];

          await seedRoleAndNavigate(cdp, baseUrl, item.route, item.role);
          const dom = await cdp.evaluate(inspectCurrentPageDom());

          if (opts.screenshotsDir && mode === 'mock' && (vp.name === 'desktop-1440' || vp.name === 'mobile-375')) {
            const safeName = (item.route === '/' ? 'home' : item.route.slice(1).replace(/[^\w-]+/g, '_'));
            const shot = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
            fs.writeFileSync(
              path.join(opts.screenshotsDir, `${safeName}--${vp.name}.png`),
              Buffer.from(shot.data, 'base64')
            );
          }

          const failures = [];
          if (item.role && !dom.pathname.startsWith(item.route)) {
            failures.push(`protected route redirected to ${dom.pathname} (expected ${item.route})`);
          }
          if (dom.rootHtmlLen < 200) failures.push(`empty #root (len=${dom.rootHtmlLen})`);
          if (dom.overflowX) failures.push(`horizontal overflow (${dom.scrollWidth} > ${dom.innerWidth})`);
          if (exceptions.length) failures.push(`uncaught exceptions: ${exceptions.join('; ')}`);
          if (consoleErrors.length) failures.push(`console.error x${consoleErrors.length}: ${consoleErrors[0].slice(0, 120)}`);
          if (httpErrors.length) failures.push(`asset HTTP >= 400: ${httpErrors.join('; ')}`);
          if (dom.brokenImages.length) failures.push(`broken images: ${dom.brokenImages.map((i) => i.src).join(', ')}`);
          if (dom.blueButtons.length) failures.push(`#1677ff buttons: ${dom.blueButtons.map((b) => b.text).join(', ')}`);
          if (dom.tahomaHits.length) failures.push(`Tahoma font detected: ${dom.tahomaHits.join(', ')}`);
          if (dom.emojiHits.length) failures.push(`Forbidden emoji detected: ${dom.emojiHits.join(', ')}`);

          routeChecks.push({
            mode,
            viewport: vp.name,
            route: item.route,
            role: item.role || 'PUBLIC',
            pass: failures.length === 0,
            failures,
          });
        }
      }
    }

    apiMode = 'mock';
    const interactiveResults = opts.offlineOnly
      ? []
      : await runInteractiveFlows(cdp, baseUrl, opts, (m) => {
          reviewsMockMode = m;
        });

    const failedRoutes = routeChecks.filter((r) => !r.pass);
    const failedFlows = interactiveResults.filter((f) => !f.pass);
    const totalChecks = routeChecks.length + interactiveResults.length;
    const totalFailures = failedRoutes.length + failedFlows.length;

    if (opts.json) {
      console.log(
        JSON.stringify(
          {
            summary: { totalChecks, passed: totalChecks - totalFailures, failed: totalFailures },
            routeChecks,
            interactiveResults,
          },
          null,
          2
        )
      );
    } else {
      console.log(`\n=== UI Browser Acceptance Report (${chromePath}) ===`);
      for (const r of routeChecks) {
        if (!r.pass || opts.verbose) {
          console.log(
            `${r.pass ? 'PASS' : 'FAIL'} [${r.mode}] [${r.viewport}] ${r.route} (${r.role})${
              r.failures.length ? ' -> ' + r.failures.join(' | ') : ''
            }`
          );
        }
      }
      for (const f of interactiveResults) {
        console.log(`${f.pass ? 'PASS' : 'FAIL'} ${f.name} -> ${f.detail}`);
      }
      console.log(
        `\nSummary: ${totalChecks - totalFailures}/${totalChecks} checks passed (${failedRoutes.length} route failures, ${failedFlows.length} interactive flow failures).`
      );
    }

    process.exitCode = totalFailures === 0 ? 0 : 1;
  } finally {
    cdp?.close();
    killProcessTree(browserProc);
    killProcessTree(previewProc);
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {
      // ignore temp cleanup errors
    }
  }
}

main().catch((err) => {
  console.error('Acceptance runner fatal error:', err);
  process.exit(1);
});
