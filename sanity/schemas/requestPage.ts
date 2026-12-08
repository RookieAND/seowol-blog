import { defineField, defineType } from 'sanity';

const rich = (name: string, title: string, description?: string) =>
  defineField({ name, title, type: 'localizedText', description });

export const requestPage = defineType({
  name: 'requestPage',
  title: '의뢰 페이지 안내문',
  type: 'document',
  fields: [
    rich('rules', '주의사항', '한 줄에 하나씩 입력하세요.'),
    rich('refundBefore', '작업 전 환불 규정'),
    rich('refundAfter', '작업 후 환불 규정'),
    rich('licenseNonCommercial', '이용 범위: 비상업용'),
    rich('licenseBroadcast', '이용 범위: 방송용'),
    rich('licenseCommercial', '이용 범위: 상업용'),
    defineField({
      name: 'faq',
      title: 'Q&A',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [defineField({ name: 'q', title: '질문', type: 'localizedString' }), defineField({ name: 'a', title: '답변', type: 'localizedText' })],
          preview: { select: { title: 'q.ko' } },
        },
      ],
    }),
    defineField({
      name: 'otherSites',
      title: '다른 사이트에서 신청하기',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [defineField({ name: 'name', title: '사이트 이름', type: 'string' }), defineField({ name: 'url', title: '링크', type: 'url' })],
          preview: { select: { title: 'name' } },
        },
      ],
    }),
  ],
  preview: { prepare: () => ({ title: '의뢰 페이지 안내문' }) },
});
