export const metadata = { title: '강서월 사이트 관리' };

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
