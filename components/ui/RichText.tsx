import { PortableText, toPlainText, type PortableTextBlock, type PortableTextComponents } from 'next-sanity';

const components: PortableTextComponents = {
  block: {
    // 편집기에서 엔터만 친 빈 줄은 간격이 벌어지지 않게 건너뛴다.
    normal: ({ children, value }) => (toPlainText(value).trim() ? <p>{children}</p> : null),
    h3: ({ children }) => <h3>{children}</h3>,
    dim: ({ children }) => <p className="dim-line">{children}</p>,
  },
  types: { divider: () => <hr /> },
};

export default function RichText({ value }: { value: PortableTextBlock[] }) {
  return <PortableText value={value} components={components} />;
}
