import { defineField, defineType } from 'sanity';

// 한/일 한 쌍으로 입력하는 필드. 일본어가 비어 있으면 사이트에서 한국어로 대체되고,
// 입력 화면에는 "미번역" 경고가 뜬다. (자동 번역은 하지 않음)
const pair = (name: string, title: string, type: 'string' | 'text') =>
  defineType({
    name,
    title,
    type: 'object',
    fieldsets: [],
    fields: [
      defineField({ name: 'ko', title: '한국어', type, validation: (r) => r.required().error('한국어는 필수입니다') }),
      defineField({
        name: 'ja',
        title: '日本語',
        type,
        description: '비워 두면 한국어가 대신 표시됩니다.',
        validation: (r) => r.custom((v) => (v ? true : '미번역: 일본어 페이지에는 한국어가 표시됩니다')).warning(),
      }),
    ],
  });

export const localizedString = pair('localizedString', '다국어 한 줄 텍스트', 'string');
export const localizedText = pair('localizedText', '다국어 여러 줄 텍스트', 'text');
