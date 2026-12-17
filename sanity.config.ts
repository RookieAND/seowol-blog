'use client';

import { visionTool } from '@sanity/vision';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { apiVersion, dataset, projectId } from './sanity/env';
import { schemaTypes } from './sanity/schemas';
import { seedTool } from './sanity/seedTool';
import { youtubeRefreshTool } from './sanity/youtubeRefreshTool';

// 단일 문서(사이트 설정, 의뢰 안내문)는 목록 없이 바로 열리도록 한다.
const singletons = ['siteSettings', 'requiredNotice'];

export default defineConfig({
  name: 'default',
  title: '강서월 사이트 관리',
  basePath: '/studio',
  projectId,
  dataset,
  schema: { types: schemaTypes, templates: (t) => t.filter((x) => !singletons.includes(x.schemaType)) },
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .id('root') // 한글 제목에서는 id가 자동으로 만들어지지 않아 직접 지정
          .title('관리')
          .items([
            S.listItem().title('사이트 설정').id('siteSettings').child(S.document().schemaType('siteSettings').documentId('siteSettings')),
            S.listItem().title('필독사항 안내문').id('requiredNotice').child(S.document().schemaType('requiredNotice').documentId('requiredNotice')),
            S.divider(),
            S.documentTypeListItem('commissionType').title('의뢰 타입 (가격표)'),
            S.documentTypeListItem('videoMeta').title('영상 정보'),
            S.documentTypeListItem('notice').title('공지사항'),
          ]),
    }),
    visionTool({ defaultApiVersion: apiVersion }),
    youtubeRefreshTool(),
    seedTool(),
  ],
});
