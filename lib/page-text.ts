import type { Locale } from './i18n';

// 페이지 고정 문구 (코드 i18n). CMS로 수정하지 않는 부분.
export const T = {
  request: {
    groups: {
      mvpv: { ko: ['PV & MV', '커버곡 & 오리지널 곡', '노래 MV & PV'], ja: ['PV & MV', 'カバー曲 & オリジナル曲', '歌MV & PV'] },
      longform: { ko: ['롱폼', '게임 & 라디오 방송편집', '롱폼 & 숏폼'], ja: ['ロングフォーム', 'ゲーム & ラジオ配信編集', 'ロング & ショート'] },
      etc: { ko: ['기타', '기타 영상', '데뷔PV & 대기화면 & 스팅어', '월페이퍼 & 쇼츠 패러디', '게임 티저'], ja: ['その他', 'その他の映像', 'デビューPV & 待機画面 & スティンガー', '壁紙 & ショートパロディ', 'ゲームティザー'] },
    },
    otherSites: { ko: '다른 사이트에서 신청하기', ja: '他のサイトで依頼する' },
    basic: { ko: '기본제작기간', ja: '基本制作期間' },
    perPerson: { ko: '인당 추가금', ja: '1人あたり追加料金' },
    days: { ko: '일', ja: '日' },
    won: { ko: '원', ja: 'ウォン' },
    apply: { ko: '커미션 신청하기', ja: '依頼を申し込む' },
    empty: { ko: '준비 중입니다', ja: '準備中です' },
  },
  portfolio: {
    viewTypes: { ko: '타입보기', ja: 'タイプを見る' },
  },
  notice: {
    tabs: { ko: ['전체보기', '필독사항', '공지사항', '이벤트'], ja: ['すべて', '必読事項', 'お知らせ', 'イベント'] },
    required: { ko: '필독사항', ja: '必読事項' },
    separate: { ko: '따로보기', ja: '個別表示' },
    search: { ko: '검색...', ja: '検索...' },
  },
  contact: {
    kakao: { ko: ['오픈카톡', '오픈채팅으로 문의'], ja: ['オープンカカオ', 'オープンチャットで問い合わせ'] },
    site: { ko: ['사이트', '편의기능을 사용한 간편신청'], ja: ['サイト', '便利機能を使った簡単申込'] },
    discord: { ko: ['디스코드', '신청자용 디스코드 서버'], ja: ['ディスコード', '依頼者用ディスコードサーバー'] },
  },
} as const;

export const t = <V extends { ko: unknown; ja: unknown }>(v: V, l: Locale) => v[l] as V['ko'];
