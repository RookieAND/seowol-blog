import type { Metadata } from 'next';
import { isLocale, locales, type Locale } from './i18n';
import { siteConfig } from './site-config';

/** 대표 도메인. Vercel에 도메인을 연결하면 자동으로 따라간다 */
export const SITE_URL = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'seowol-site.vercel.app'}`;
export const SITE_NAME = { ko: '강서월', ja: 'カンソウォル' };

/** 검색에 노출할 화면과 [제목, 설명]. 사이트맵도 이 목록으로 만든다 */
export const PAGES = {
  '': {
    ko: ['강서월 작업 의뢰 통합 사이트 | MV · PV 영상 제작', '커버곡·오리지널 곡 MV & PV, 게임·라디오 방송 편집, 데뷔PV와 대기화면까지. 강서월에게 영상 제작을 의뢰하세요. 신속하고 정확하게 제작해드립니다.'],
    ja: ['カンソウォル 制作依頼 統合サイト | MV · PV 映像制作', 'カバー曲・オリジナル曲のMV & PV、ゲーム・ラジオ配信の編集、デビューPVや待機画面まで。カンソウォルが迅速かつ正確に制作いたします。'],
  },
  '/request/mvpv': {
    ko: ['MV & PV 제작 가격 · 타입', '커버곡·오리지널 곡 노래 MV와 PV의 타입별 가격, 제작 기간, 빠른 마감과 추가 옵션을 확인하세요.'],
    ja: ['MV & PV制作の料金 · タイプ', 'カバー曲・オリジナル曲のMVとPVのタイプ別料金、制作期間、特急納期と追加オプションをご確認いただけます。'],
  },
  '/request/longform': {
    ko: ['롱폼 · 방송 편집 가격 · 타입', '게임·라디오 방송 편집 롱폼과 숏폼의 타입별 가격과 제작 기간을 확인하세요.'],
    ja: ['ロングフォーム · 配信編集の料金 · タイプ', 'ゲーム・ラジオ配信編集のタイプ別料金と制作期間をご確認いただけます。'],
  },
  '/request/etc': {
    ko: ['데뷔PV · 대기화면 제작 가격 · 타입', '데뷔PV, 대기화면, 스팅어, 월페이퍼 등 방송에 필요한 영상의 타입별 가격과 제작 기간을 확인하세요.'],
    ja: ['デビューPV · 待機画面制作の料金 · タイプ', 'デビューPV、待機画面、スティンガー、壁紙など配信に必要な映像のタイプ別料金と制作期間をご確認いただけます。'],
  },
  '/portfolio': {
    ko: ['포트폴리오', '강서월이 작업한 MV, PV, 방송 편집, 데뷔PV 영상을 연도와 분류, 태그별로 모아 볼 수 있습니다.'],
    ja: ['ポートフォリオ', 'カンソウォルが制作したMV、PV、配信編集、デビューPVを年・分類・タグごとにご覧いただけます。'],
  },
  '/notice': {
    ko: ['의뢰 전 필독사항', '영상 제작을 의뢰하기 전에 확인할 안내사항, 빠른 마감, 환불 규정, 자주 묻는 질문을 정리했습니다.'],
    ja: ['依頼前の必読事項', '映像制作をご依頼いただく前にご確認いただきたい案内、特急納期、返金規定、よくある質問をまとめました。'],
  },
  '/notice/board': {
    ko: ['공지 · 이벤트', '강서월의 새 소식과 진행 중인 이벤트를 확인하세요.'],
    ja: ['お知らせ · イベント', 'カンソウォルの最新情報と開催中のイベントをご確認いただけます。'],
  },
  '/apply': {
    ko: ['영상 제작 신청서', 'MV, PV, 롱폼, 숏츠 등 원하는 영상의 제작 신청서를 작성하세요. 오픈카톡과 디스코드로도 문의할 수 있습니다.'],
    ja: ['映像制作 申込書', 'MV、PV、ロングフォーム、ショートなど、ご希望の映像の制作をお申し込みいただけます。オープンカカオやディスコードでもお問い合わせいただけます。'],
  },
} satisfies Record<string, Record<Locale, [string, string]>>;
type Path = keyof typeof PAGES;

const KEYWORDS: Record<Locale, string[]> = {
  ko: ['강서월', 'SEOWOL', '영상 제작', '영상 편집', '영상 커미션', 'MV 제작', 'PV 제작', '커버곡 영상', '데뷔PV', '대기화면', '방송 편집', '숏츠 편집'],
  ja: ['カンソウォル', 'SEOWOL', '映像制作', '動画編集', '映像依頼', 'MV制作', 'PV制作', '歌ってみた 動画', 'デビューPV', '待機画面', '配信編集', 'ショート編集'],
};

export const languages = (path: string) => ({ ...Object.fromEntries(locales.map((l) => [l, `${SITE_URL}/${l}${path}`])), 'x-default': `${SITE_URL}/ko${path}` });

export function pageMetadata(locale: Locale, path: Path): Metadata {
  const [name, description] = PAGES[path][locale];
  const title = path ? `${name} | ${SITE_NAME[locale]}` : name;
  const url = `${SITE_URL}/${locale}${path}`;
  // 화면마다 openGraph를 새로 쓰면 opengraph-image 파일은 빠지므로 직접 넣는다
  const images = [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: locale === 'ko' ? '강서월 캐릭터 일러스트' : 'カンソウォルのキャラクターイラスト' }];
  return {
    title,
    description,
    keywords: KEYWORDS[locale],
    alternates: { canonical: url, languages: languages(path) },
    openGraph: { type: 'website', siteName: SITE_NAME[locale], title, description, url, locale: locale === 'ko' ? 'ko_KR' : 'ja_JP', alternateLocale: locale === 'ko' ? 'ja_JP' : 'ko_KR', images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

/** 주소가 고정된 화면: export const generateMetadata = metadataFor('/apply') */
export const metadataFor = (path: Path) => async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => {
  const { locale } = await params;
  return isLocale(locale) ? pageMetadata(locale, path) : {};
};

/** 검색 엔진에 알려 줄 사이트·제작자 정보 (JSON-LD) */
export const siteJsonLd = (locale: Locale, links: string[]) =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${SITE_URL}/#site`, url: `${SITE_URL}/${locale}`, name: SITE_NAME[locale], alternateName: 'SEOWOL', inLanguage: locale, publisher: { '@id': `${SITE_URL}/#org` } },
      { '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: SITE_NAME[locale], alternateName: 'SEOWOL', url: SITE_URL, logo: `${SITE_URL}/logo.png`, image: `${SITE_URL}/logo.png`, description: PAGES[''][locale][1], sameAs: [`https://www.youtube.com/channel/${siteConfig.ownChannelIds[0]}`, ...links] },
    ],
  }).replace(/</g, '\\u003c');
