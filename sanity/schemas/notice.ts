import { defineField, defineType } from 'sanity';

export const notice = defineType({
  name: 'notice',
  title: '공지사항',
  type: 'document',
  fields: [
    defineField({
      name: 'category',
      title: '분류',
      type: 'string',
      options: { list: [{ title: '필독사항', value: 'required' }, { title: '공지', value: 'notice' }, { title: '이벤트', value: 'event' }], layout: 'radio' },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'title', title: '제목', type: 'localizedString', validation: (r) => r.required() }),
    defineField({ name: 'body', title: '본문', type: 'localizedText' }),
    defineField({ name: 'publishedAt', title: '작성일', type: 'date', initialValue: () => new Date().toISOString().slice(0, 10), validation: (r) => r.required() }),
    defineField({ name: 'image', title: '이미지', type: 'image', description: '이미지 첨부가 필요한지 클라이언트 확인 중입니다.' }),
  ],
  orderings: [{ title: '최신순', name: 'dateDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: { select: { title: 'title.ko', subtitle: 'publishedAt' } },
});
