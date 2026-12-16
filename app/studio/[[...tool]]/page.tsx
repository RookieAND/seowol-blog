import { NextStudio } from 'next-sanity/studio';
import config from '@/sanity.config';

// 화면은 브라우저에서 그려지므로 서버는 빈 껍데기를 한 번만 만들어 둔다
export const dynamic = 'force-static';
export { metadata, viewport } from 'next-sanity/studio';
export const generateStaticParams = () => [{ tool: [] }];

export default function StudioPage() {
  return <NextStudio config={config} />;
}
