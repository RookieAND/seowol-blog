import { defineCliConfig } from 'sanity/cli';

// scripts/sanity-ja.ts 같은 `sanity exec` 스크립트용. 프로젝트 ID는 공개 값이다
export default defineCliConfig({ api: { projectId: 'cygqea4y', dataset: 'production' } });
