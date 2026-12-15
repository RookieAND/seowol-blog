import { defineField, defineType } from 'sanity';

// Notice 페이지 "필독사항" 탭에 위에서부터 순서대로 표시되는 안내 카드들.
// (기본 안내사항, 빠른마감, 비공개 추가금, 환불규정, 이용 범위, 자주 묻는 질문 등)
export const requiredNotice = defineType({
  name: 'requiredNotice',
  title: '필독사항 안내문',
  type: 'document',
  fields: [
    defineField({
      name: 'sections',
      title: '안내 카드',
      type: 'array',
      description: '카드 하나가 화면의 큰 상자 하나입니다. 순서를 끌어서 바꿀 수 있습니다.',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'title', title: '카드 제목', type: 'localizedString', description: '예: 환불규정' }),
            defineField({ name: 'body', title: '내용', type: 'localizedRichText', description: '엔터를 치면 새 문단이 됩니다. 편집기 위쪽 메뉴에서 소제목, 흐린 글씨, 굵게, 구분선을 넣을 수 있습니다.' }),
          ],
          preview: { select: { title: 'title.ko' } },
        },
      ],
    }),
  ],
  preview: { prepare: () => ({ title: '필독사항 안내문' }) },
});
