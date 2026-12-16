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
    // 영상 수, 최신 영상, 연도 버튼은 유튜브 재생목록 제목으로 자동 처리한다 (lib/youtube.ts getWorkPlaylists)
    defineField({
      name: 'otherSites',
      title: '다른 사이트에서 신청하기',
      type: 'array',
      description: '메인 화면 맨 아래 버튼과 모든 화면의 바닥글에 나옵니다. (크몽, 아트머그, 크레페 등)',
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
  ],
  preview: { prepare: () => ({ title: '사이트 설정' }) },
});
