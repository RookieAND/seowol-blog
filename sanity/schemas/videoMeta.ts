import { defineField, defineType } from 'sanity';

// 유튜브 영상 ID 기준으로 "덮어쓸 정보"만 등록한다.
// 등록하지 않은 영상은 유튜브 제목/설명이 그대로 사용된다.
export const videoMeta = defineType({
  name: 'videoMeta',
  title: '영상 정보',
  type: 'document',
  fields: [
    defineField({
      name: 'videoId',
      title: '유튜브 영상 ID',
      type: 'string',
      description: '유튜브 주소 watch?v= 뒤의 11자리입니다. 예: dQw4w9WgXcQ',
      validation: (r) => r.required().regex(/^[\w-]{11}$/, { name: 'youtube id' }).error('11자리 영상 ID를 입력해 주세요'),
    }),
    defineField({ name: 'titleKo', title: '제목 (한국어 덮어쓰기)', type: 'string', description: '비워 두면 유튜브 제목을 사용합니다. 일본어 페이지는 항상 유튜브 일본어 제목을 사용합니다.' }),
    defineField({ name: 'descriptionKo', title: '제목 아래 설명 (한국어)', type: 'text', rows: 3 }),
    defineField({ name: 'clientName', title: '클라이언트 이름', type: 'string' }),
    defineField({ name: 'completedAt', title: '제작 완료일', type: 'date', description: '업로드일과 다를 수 있어 직접 입력합니다.' }),
    defineField({
      name: 'category',
      title: '영상 타입',
      type: 'string',
      options: {
        list: [
          { title: 'MV & PV', value: 'mvpv' },
          { title: '롱폼', value: 'longform' },
          { title: '기타', value: 'etc' },
        ],
      },
    }),
    defineField({ name: 'subType', title: '세부 분류', type: 'string', description: '예: SSR타입, S타입, 데뷔PV, 방송화면, 숏츠 등' }),
    defineField({ name: 'tags', title: '태그', type: 'array', of: [{ type: 'string' }], options: { layout: 'tags' }, validation: (r) => r.max(6) }),
  ],
  preview: { select: { title: 'titleKo', subtitle: 'videoId' }, prepare: ({ title, subtitle }) => ({ title: title || subtitle, subtitle }) },
});
