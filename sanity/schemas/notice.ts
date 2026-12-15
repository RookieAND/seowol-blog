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
      description: '필독사항은 왼쪽 메뉴의 "필독사항 안내문"에서 수정합니다.',
      options: { list: [{ title: '공지', value: 'notice' }, { title: '이벤트', value: 'event' }], layout: 'radio' },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'title', title: '제목', type: 'localizedString', validation: (r) => r.required() }),
    defineField({ name: 'body', title: '본문', type: 'localizedRichText', description: '엔터를 치면 새 문단이 됩니다. 편집기 위쪽 메뉴에서 소제목, 흐린 글씨, 굵게, 구분선을 넣을 수 있습니다.' }),
    defineField({ name: 'publishedAt', title: '작성일', type: 'date', initialValue: () => new Date().toISOString().slice(0, 10), validation: (r) => r.required() }),
    defineField({ name: 'pinned', title: '맨 위에 고정', type: 'boolean', description: '목록 맨 위에 고정 표시합니다. (/v2 화면)', initialValue: false }),
  ],
  orderings: [{ title: '최신순', name: 'dateDesc', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: { select: { title: 'title.ko', subtitle: 'publishedAt' } },
});
