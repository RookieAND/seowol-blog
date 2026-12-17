import { defineField, defineType } from 'sanity';
import { SUBTYPES, type Group } from '../../lib/site-config';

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
      description: '유튜브 주소 watch?v= 뒤의 11자리입니다. 예: dQw4w9WgXcQ. 공개·일부 공개 영상 모두 등록할 수 있어요 (비공개 영상은 사이트에서 재생되지 않아요).',
      validation: (r) => r.required().regex(/^[\w-]{11}$/, { name: 'youtube id' }).error('11자리 영상 ID를 입력해 주세요'),
    }),
    defineField({ name: 'titleKo', title: '제목 (한국어 덮어쓰기)', type: 'string', description: '비워 두면 유튜브 제목을 사용합니다. 일본어 페이지는 항상 유튜브 일본어 제목을 사용합니다.' }),
    defineField({ name: 'descriptionKo', title: '제목 아래 설명 (한국어)', type: 'text', rows: 3 }),
    defineField({ name: 'clientName', title: '클라이언트 이름', type: 'string' }),
    defineField({ name: 'completedAt', title: '제작 완료일', type: 'date', description: '카드에 표시되고 최신순 정렬에 쓰입니다. 연도 버튼은 사이트 설정의 재생목록을 따르며, 재생목록에 없는 영상만 이 날짜로 정합니다.', validation: (r) => r.required() }),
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
        layout: 'radio',
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'subType',
      title: '세부 분류',
      type: 'string',
      description: '포트폴리오 화면의 분류 버튼과 같습니다. MV & PV: SSR~C타입·타입외 / 롱폼: 방송화면·라디오·디스코드·숏츠 / 기타: 데뷔PV~콘서트',
      options: { list: [...new Set(Object.values(SUBTYPES).flat())] },
      validation: (r) =>
        r.required().custom((v, ctx) => {
          const category = (ctx.document as { category?: Group } | undefined)?.category;
          if (!v || !category || SUBTYPES[category].includes(v)) return true;
          return `선택한 영상 타입에서는 ${SUBTYPES[category].join(', ')} 중 하나를 골라 주세요`;
        }),
    }),
    defineField({
      name: 'editPoint',
      title: '편집점',
      type: 'string',
      description: '롱폼 포트폴리오의 "편집점 O / 편집점 X" 버튼에 쓰입니다.',
      options: { list: ['편집점 O', '편집점 X'], layout: 'radio' },
      hidden: ({ document }) => document?.category !== 'longform',
    }),
    defineField({ name: 'note', title: '특이사항', type: 'string', description: '메모용입니다. 사이트에는 표시되지 않습니다.' }),
    defineField({ name: 'tags', title: '태그', type: 'array', of: [{ type: 'string' }], options: { layout: 'tags' }, description: '카드 아래에 최대 6개 표시됩니다. 비워 두면 유튜브 제목의 해시태그를 사용합니다.', validation: (r) => r.max(6) }),
  ],
  preview: { select: { title: 'titleKo', subtitle: 'videoId' }, prepare: ({ title, subtitle }) => ({ title: title || subtitle, subtitle }) },
});
