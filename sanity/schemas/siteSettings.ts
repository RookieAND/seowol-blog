import { defineField, defineType } from 'sanity';
import { youtubePlaylistId } from '../../lib/site-config';
import { PlaylistRefreshInput } from '../PlaylistRefreshInput';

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
      name: 'playlists',
      title: '연도별 재생목록',
      type: 'array',
      components: { input: PlaylistRefreshInput },
      description: '포트폴리오의 연도 버튼입니다. 적은 순서대로 나오고, 누르면 그 재생목록의 영상이 보입니다. 영상 수와 메인의 최근 작업도 이 재생목록으로 계산하며, 라벨의 연도가 가장 큰 것을 올해로 봅니다. 새해에는 항목을 하나 추가하세요. 전부 비우면 기본값(~ 2025, 2026)이 쓰입니다.',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'label', title: '라벨', type: 'string', description: '버튼에 보이는 글자. 예: 2027, ~ 2025', validation: (r) => r.required().regex(/\d{4}/, { name: '연도' }).error('2027처럼 네 자리 연도를 넣어 주세요') }),
            defineField({
              name: 'url',
              title: '재생목록 주소',
              type: 'string',
              description: '유튜브 재생목록 주소를 그대로 붙여 넣으세요. 공개 또는 일부 공개여야 합니다.',
              validation: (r) => r.required().custom((v) => !v || youtubePlaylistId(v) ? true : '유튜브 재생목록 주소를 입력해 주세요 (list=가 들어 있는 주소)'),
            }),
          ],
          preview: { select: { title: 'label', subtitle: 'url' } },
        },
      ],
    }),
    defineField({
      name: 'featured',
      title: '메인 대표작 (6개)',
      type: 'array',
      description: '메인 화면 "02 포트폴리오" 맨 위에 나오는 영상입니다. 앞의 2개는 윗줄에 크게, 나머지 4개는 아랫줄에 작게 나옵니다. "영상 정보"에 등록한 영상을 제목으로 검색해 고르고, 끌어서 순서를 바꿀 수 있습니다. 6개보다 적게 고르면 남는 칸은 최신 영상으로 채워집니다.',
      of: [{ type: 'reference', to: [{ type: 'videoMeta' }] }],
      validation: (r) => r.max(6).unique(),
    }),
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
