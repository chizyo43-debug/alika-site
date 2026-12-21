/* Ana sayfanın dile bağlı bütün metinleri. Yapı (sıra, platform, görsel, video) Home.tsx'te kalır;
   burada yalnız okunan yazı vardır. Dil dosyaları yalnız `import type` kullanır ki derleme betiği
   (tools/build-language-homes.mjs) onları Node ile doğrudan okuyabilsin. */

export type ScreenId =
  | 'win-panel' | 'win-rules' | 'win-quiz' | 'win-protect' | 'win-homework'
  | 'and-panel' | 'and-reward' | 'and-quiz' | 'and-protect' | 'and-child';

export type AudienceId = 'kardes' | 'ilk-telefon' | 'sinav' | 'paylasimli';
export type ControlFeature = 'dailyTime' | 'appRules' | 'webFilter' | 'reports' | 'tamperProof';
export type LearningFeature = 'quiz' | 'content' | 'figures' | 'exam' | 'notes';
export type FamilyFeature = 'tasks' | 'network' | 'messages' | 'sharedPhone';
export type TvGame = 'rally' | 'station' | 'wheel' | 'nameCity';
export type VideoKey = 'winSetup' | 'androidSetup' | 'ad' | 'firstDay' | 'winPanel' | 'andPanel' | 'homeNetwork' | 'addContent' | 'lgs' | 'quizShort';
export type PlanStatus = 'ready' | 'dev' | 'plan';
/* src/data/social.json içindeki hesapların kimlikleri (aynı sıra). */
export type SocialId = 'instagram' | 'facebook' | 'x' | 'youtube' | 'linkedin';

export interface TitleBody {
  title: string;
  body: string;
}

export interface NameBody {
  name: string;
  body: string;
}

interface FeatureGroupCopy<K extends string> {
  title: string;
  lead: string;
  items: Record<K, NameBody>;
}

interface OfferCopy {
  title: string;
  trial: string;
  points: string[];
}

interface PlatformCopy {
  tags: string[];
  title: string;
  body: string;
}

export interface HomeCopy {
  /* Arama motoru ve JS'siz okuyucu için statik metin (derlemede HTML'e yazılır). */
  seo: {
    h1: string;
    pricing: string;
    schemaDescription: string;
    featureList: string[];
  };
  a11y: {
    skip: string;
    home: string;
    mainMenu: string;
    footerMenu: string;
    toLight: string;
    toDark: string;
    storeAria: string;
    playAria: string;
    scrollDown: string;
    language: string;
    tvGames: string;
    openScreen: (label: string, platform: string) => string;
    screenAlt: (label: string) => string;
  };
  nav: { features: string; videos: string; faq: string; privacy: string; offer: string; content: string; plan: string };
  store: { forWindows: string; forAndroid: string; getStore: string; getPlay: string };
  hero: {
    how: string;
    platforms: string;
    trust: string;
    contact: string;
    mascotAlt: string;
    tagline: [string, string];
    live: string;
  };
  /* Açılıştaki ürün cümlesi ve cihaza göre öne çıkan deneme düğmeleri; alttaki yapışkan çubuk da bunları kullanır. */
  cta: {
    pitch: string;
    trialPlay: string;
    trialStore: string;
    alsoStore: string;
    alsoPlay: string;
    appleNote: string;
    trustLine: string;
    stickyBoth: string;
    stickyChoose: string;
  };
  demo: TitleBody;
  screens: Record<ScreenId, { label: string; body: string }>;
  dialog: { watch: string; close: string; note?: string };
  intro: {
    eyebrow: string;
    /* Vurgu ortadaki parçadadır: [önce, vurgulu, sonra]. */
    lead: [string, string, string];
    watchVideos: string;
    stats: { value: string; label: string }[];
  };
  rail: { title: string; lead: string };
  platforms: {
    windows: PlatformCopy & { imageAlt: string };
    android: PlatformCopy & { imageAlt: string };
    tv: PlatformCopy & { imageAlt: string; ready: string; download: string; packs: string; games: Record<TvGame, NameBody> };
  };
  audiences: {
    title: string;
    lead: string;
    guide: string;
    items: Record<AudienceId, TitleBody & { points: string[] }>;
  };
  features: {
    title: string;
    lead: string;
    control: FeatureGroupCopy<ControlFeature>;
    learning: FeatureGroupCopy<LearningFeature>;
    family: FeatureGroupCopy<FamilyFeature>;
  };
  how: {
    title: string;
    lead: string;
    steps: TitleBody[];
    videos: string;
    firstSetup: string;
    usage: string;
    /* Videolar Türkçe; diğer dillerde bunu söyleyen kısa not. */
    videoNote?: string;
    /* Yalnız tr: /nasil-kullanilir/ sayfasına bağlantı metni. */
    howto?: string;
  };
  videos: Record<VideoKey, TitleBody>;
  ages: { title: string; lead: string; unit: string; items: TitleBody[] };
  trust: { eyebrow: string; title: string; items: TitleBody[]; privacyLink: string };
  /* Deneme ve satın alma: fiyat yazılmaz, mağaza sayfası güncel fiyatı gösterir. */
  offer: { title: string; lead: string; windows: OfferCopy; android: OfferCopy; note: string };
  /* Hakkımızda hikâyesi ve durum kartı: hazır, geliştiriliyor, plan aşamasında. */
  about: {
    eyebrow: string;
    title: string;
    story: string[];
    signature: string;
    planTitle: string;
    plan: { status: PlanStatus; label: string; items: string[] }[];
    contentLink: string;
  };
  faq: { title: string; lead: string; items: { q: string; a: string }[] };
  /* Yalnız yayımlanmış rehberleri olan dillerde ana sayfada rehber bandı çıkar. */
  guides?: { title: string; lead: string; all: string; items: { href: string; title: string; body: string }[] };
  /* whatsapp / whatsappChannel: yalnız WhatsApp Business destek hattı ve duyuru kanalı olan dilde (tr); bağlantı metinleri. */
  contact: { eyebrow: string; title: string; lead: string; copy: string; copied: string; whatsapp?: string; whatsappChannel?: string };
  /* Öne çıkan sosyal medya (sağ alttaki sabit düğmeler + #sosyal bölümü). Yalnız WhatsApp hattı olan dilde (tr). */
  spotlight?: {
    dockLabel: string;
    eyebrow: string;
    title: string;
    whatsapp: { title: string; body: string; chat: string; channel: string; dock: string };
    instagram: { title: string; body: string; cta: string };
    youtube: { title: string; body: string; cta: string; dock: string };
    others: string;
  };
  footer: {
    tagline: string;
    product: string;
    download: string;
    support: string;
    legal: string;
    platforms: string;
    audiences: string;
    features: string;
    how: string;
    about: string;
    faq: string;
    guides: string;
    /* Yalnız okullar sayfası olan dilde (tr). */
    schools?: string;
    /* Yalnız "Nasıl kullanılır" sayfası olan dilde (tr). */
    howto?: string;
    /* Yalnız ders videoları sayfası olan dilde (tr): /ders/. */
    lessons?: string;
    content: string;
    email: string;
    /* Yalnız WhatsApp Business destek hattı olan dilde (tr). */
    whatsapp?: string;
    /* Yalnız WhatsApp duyuru kanalı olan dilde (tr). */
    whatsappChannel?: string;
    privacy: string;
    terms: string;
    /* Yalnız Japonca: 特定商取引法に基づく表記 (/ja/tokushoho/). */
    tokushoho?: string;
    /* Sosyal medya satırı: listenin adı ve her hesabın erişilebilir adı. Adres ve simge src/data/social.json'da;
       YouTube kanalı da bu satırdadır. */
    follow: string;
    social: Record<SocialId, string>;
  };
}
