import { defineField, defineType } from 'sanity';

export const siteSettings = defineType({
  name: 'siteSettings',
  title: '사이트 설정',
  type: 'document',
  fields: [
    defineField({
      name: 'careerStart',
      title: '영상 제작 시작일',
      type: 'date',
      description: '메인 화면의 "N년 N개월" 경력이 이 날짜 기준으로 매달 자동 갱신됩니다.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'thisYearPlaylistId',
      title: '올해 작업 영상 재생목록 ID',
      type: 'string',
      description: '이 재생목록의 영상 개수가 "올해 작업한 영상"에 표시됩니다. (유튜브 주소의 list= 뒤 값)',
    }),
    defineField({
      name: 'allPlaylistIds',
      title: '총 작업 영상 재생목록 ID 목록',
      type: 'array',
      of: [{ type: 'string' }],
      description: '여러 재생목록의 영상 개수를 합산해 "지금까지 작업한 영상"에 표시합니다. 같은 영상이 두 재생목록에 있으면 중복 집계됩니다.',
    }),
    defineField({
      name: 'latestPlaylistId',
      title: '최신 영상 스트립 재생목록 ID',
      type: 'string',
      description: '메인 하단에 자동으로 흐르는 최신 영상(최대 20개)을 가져올 재생목록입니다.',
    }),
    defineField({
      name: 'yearButtons',
      title: '연도 버튼',
      type: 'array',
      description: '포트폴리오 연도 필터 버튼입니다. 새해가 되면 항목을 추가하세요.',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'key', title: '구분값', type: 'string', description: '예: 2026, before (링크에 사용)', validation: (r) => r.required() }),
            defineField({ name: 'label', title: '표시 문구', type: 'string', description: '예: 2026, ~ 2025', validation: (r) => r.required() }),
          ],
          preview: { select: { title: 'label' } },
        },
      ],
    }),
    defineField({
      name: 'featured',
      title: '메인 대표작 (6개)',
      type: 'array',
      description: '메인 상단에 크게 보이는 작품입니다. 앞의 2개는 큰 칸, 나머지 4개는 작은 칸입니다.',
      of: [{ type: 'reference', to: [{ type: 'videoMeta' }] }],
      validation: (r) => r.max(6),
    }),
    defineField({
      name: 'otherSites',
      title: '다른 사이트에서 신청하기',
      type: 'array',
      description: '의뢰 페이지 하단 버튼입니다. (크몽, 아트머그, 크레페 등)',
      of: [
        {
          type: 'object',
          fields: [defineField({ name: 'name', title: '사이트 이름', type: 'string' }), defineField({ name: 'url', title: '링크', type: 'url' })],
          preview: { select: { title: 'name' } },
        },
      ],
    }),
    defineField({ name: 'kakaoUrl', title: '오픈카톡 링크', type: 'url' }),
    defineField({ name: 'discordUrl', title: '디스코드 서버 링크', type: 'url' }),
    defineField({ name: 'email', title: '문의 이메일', type: 'string', description: '연락 방식에서 이메일을 뺄지 클라이언트 확인 중입니다.' }),
  ],
  preview: { prepare: () => ({ title: '사이트 설정' }) },
});
