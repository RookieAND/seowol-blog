// 신청 폼 정의 (코드 고정). 화면 렌더링과 서버 검증이 같은 정의를 사용한다.
export type Kind = 'text' | 'textarea' | 'date' | 'choice' | 'multi' | 'credits';
export type Field = {
  key: string;
  label: string;
  kind: Kind;
  placeholder?: string;
  options?: string[];
  note?: string;
  required?: boolean;
  side?: 'left' | 'right';
};

export const FORM_TYPES = ['mvpv', 'etcpv', 'longform', 'shorts', 'etc'] as const;
export type FormType = (typeof FORM_TYPES)[number];

export const FORM_LABELS: Record<FormType, string> = {
  mvpv: 'MV & PV',
  etcpv: '기타PV',
  longform: '롱폼',
  shorts: '숏츠',
  etc: '기타',
};

const SUBTYPES: Record<FormType, string[]> = {
  mvpv: ['SSR타입', 'S타입', 'A타입', 'B타입', 'C타입', '원곡카피', '앨범타입', '스토리MV', '타입외'],
  etcpv: ['데뷔PV', '게임티저', 'Live2D쇼케이스', '이벤트 티저'],
  longform: ['방송화면사용', '라디오', '디스코드'],
  shorts: ['밈 & 패러디', '노래커버', '방송클립'],
  etc: ['라이브 자막', '대기화면', '스팅어', '월페이퍼', '기타'],
};

const L = (key: string, label: string, kind: Kind, extra: Partial<Field> = {}): Field => ({ key, label, kind, side: 'left', ...extra });
const R = (key: string, label: string, options: string[], note?: string): Field => ({ key, label, kind: 'choice', options, note, side: 'right', required: true });

const name = L('name', '신청자 이름', 'text', { placeholder: '닉네임 & 입금자명', required: true });
const contact = L('contact', '연락처', 'text', { placeholder: '이메일 또는 디스코드 또는 카톡링크', required: true });
const headcount = L('headcount', '인원수', 'text', { placeholder: '1명 ~ N명' });
const LANG_HINT = '한국어 / 일본어 / 영어';
const subLang = L('subLang', '자막언어', 'text', { placeholder: LANG_HINT });
const videoLang = L('videoLang', '영상언어', 'text', { placeholder: LANG_HINT });
const deadline = L('deadline', '희망 마감일', 'date', { placeholder: 'YYYY-MM-DD', note: '추천 : 최소 업로드 1~2일전' });
const etc = L('etc', '기타', 'text', { placeholder: '기타사항 & 원하시는 영상스타일' });

const rigging = R('rigging', '리깅추가', ['선택안함', '파츠분리 필요', '파츠분리 완료'], '파츠분리가 되어있을 경우 파츠분리 완료를 선택해주세요');
const portfolio = R('portfolio', '포폴공개', ['공개', '비공개'], '비공개시 추가금이 듭니다.');
const wip = R('wip', 'WIP 선공개', ['공개', '비공개'], '트위터에 작업과정이 올라갑니다. 비공개 선택시 영상이 업로드 된 후 올라갑니다. (비공개 요청은 따로 문의)');
const thumbnail = R('thumbnail', '썸네일', ['신청안함', '신청함'], '썸네일을 추가 신청시 추가금이 듭니다. (10,000원)');
const shorts = R('shorts', '숏츠 추가', ['신청안함', '신청함'], '숏츠를 추가 신청시 추가금이 듭니다. (10,000~30,000원)');
const ytSub = R('ytSub', '유튜브 자막', ['신청안함', '신청함'], '유튜브 자막을 추가 신청시 추가금이 듭니다. (10,000원)');

export const FORMS: Record<FormType, { subtypes: string[]; fields: Field[] }> = {
  mvpv: {
    subtypes: SUBTYPES.mvpv,
    fields: [
      name, contact,
      L('song', '곡이름', 'text', { placeholder: '한글명 & 영문,일어', required: true }),
      headcount, subLang,
      L('credits', '크래딧', 'credits'),
      L('lyrics', '가사 & 파트', 'textarea', { placeholder: '(이름) 가사 또는 링크' }),
      deadline, etc,
      rigging, portfolio, wip, thumbnail, shorts, ytSub,
    ],
  },
  etcpv: {
    subtypes: SUBTYPES.etcpv,
    fields: [
      name, contact, videoLang,
      L('content', '영상 내용', 'textarea', { placeholder: '스토리보드나 원하시는 구성을 말씀해주세요' }),
      deadline, etc,
      rigging, portfolio, wip, thumbnail, shorts,
    ],
  },
  longform: {
    subtypes: SUBTYPES.longform,
    fields: [
      name, contact, headcount,
      L('emphasis', '특이사항', 'textarea', { placeholder: '영상에 강조점\n버추얼이 강조되었으면 좋겠어요\n이런 재밌는 부분을 강조했으면 좋겠어요\n등....' }),
      L('channel', '업로드 채널', 'text', { placeholder: '업로드될 채널 링크' }),
      deadline, etc,
      R('editPoints', '편집점', ['편집점제공', '편집점비제공'], '편집점 비제공시 가격이 추가 됩니다'),
      portfolio, shorts,
    ],
  },
  shorts: {
    subtypes: SUBTYPES.shorts,
    fields: [
      name, contact,
      L('reference', '레퍼런스', 'text', { placeholder: '레퍼런스 영상 링크' }),
      subLang, deadline, etc,
      rigging, portfolio, wip,
    ],
  },
  etc: {
    subtypes: SUBTYPES.etc,
    fields: [
      name, contact,
      L('song', '곡이름', 'text', { placeholder: '라이브 자막만 해당' }),
      subLang,
      L('content', '신청내용', 'textarea', { placeholder: '대기화면 & 스팅어 : 안에 들어갈 키워드 등..\n라이브자막 : 원하는 폰트 스타일이나 컨셉' }),
      deadline, etc,
      portfolio, wip,
    ],
  },
};

export const CREDIT_KEYS = ['보컬', '일러스트', '믹스', '디자인', '기타'] as const;
export const MAX_LEN = 1500;
