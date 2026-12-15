import { defineArrayMember, defineField, defineType } from 'sanity';

// 한/일 한 쌍으로 입력하는 필드. 일본어가 비어 있으면 사이트에서 한국어로 대체되고,
// 입력 화면에는 "미번역" 경고가 뜬다. (자동 번역은 하지 않음)
export const localizedString = defineType({
  name: 'localizedString',
  title: '다국어 한 줄 텍스트',
  type: 'object',
  fields: [
    defineField({ name: 'ko', title: '한국어', type: 'string', validation: (r) => r.required().error('한국어는 필수입니다') }),
    defineField({
      name: 'ja',
      title: '日本語',
      type: 'string',
      description: '비워 두면 한국어가 대신 표시됩니다.',
      validation: (r) => r.custom((v) => (v ? true : '미번역: 일본어 페이지에는 한국어가 표시됩니다')).warning(),
    }),
  ],
});

// 공지·필독사항 본문. 사이트 디자인에 있는 서식만 고를 수 있게 제한한다.
const richText = [
  defineArrayMember({
    type: 'block',
    styles: [{ title: '본문', value: 'normal' }, { title: '소제목', value: 'h3' }, { title: '흐린 글씨', value: 'dim' }],
    lists: [],
    marks: { decorators: [{ title: '굵게', value: 'strong' }], annotations: [] },
  }),
  defineArrayMember({
    type: 'object',
    name: 'divider',
    title: '구분선',
    fields: [defineField({ name: 'style', type: 'string', initialValue: 'line', hidden: true })], // Sanity 객체는 필드가 1개 이상 필요
    preview: { prepare: () => ({ title: '──────── 구분선 ────────' }) },
  }),
];

export const localizedRichText = defineType({
  name: 'localizedRichText',
  title: '다국어 본문',
  type: 'object',
  fields: [
    defineField({ name: 'ko', title: '한국어', type: 'array', of: richText, validation: (r) => r.required().error('한국어는 필수입니다') }),
    defineField({
      name: 'ja',
      title: '日本語',
      type: 'array',
      of: richText,
      description: '비워 두면 한국어가 대신 표시됩니다.',
      validation: (r) => r.custom((v) => (v?.length ? true : '미번역: 일본어 페이지에는 한국어가 표시됩니다')).warning(),
    }),
  ],
});
