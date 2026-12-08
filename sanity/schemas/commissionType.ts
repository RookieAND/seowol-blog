import { defineField, defineType } from 'sanity';

const option = (name: string) =>
  defineField({
    name,
    title: name === 'rushOptions' ? '급행 옵션' : '옵션',
    type: 'array',
    of: [
      {
        type: 'object',
        fields: [
          defineField({ name: 'label', title: '문구', type: 'localizedString', description: '예: 14일안으로' }),
          defineField({ name: 'extraFee', title: '추가금 (원)', type: 'number', validation: (r) => r.min(0) }),
        ],
        preview: { select: { title: 'label.ko', subtitle: 'extraFee' } },
      },
    ],
  });

export const commissionType = defineType({
  name: 'commissionType',
  title: '의뢰 타입 (가격표)',
  type: 'document',
  fields: [
    defineField({
      name: 'group',
      title: '묶음',
      type: 'string',
      options: { list: [{ title: 'MV & PV', value: 'mvpv' }, { title: '롱폼', value: 'longform' }, { title: '기타', value: 'etc' }] },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'name', title: '타입 이름', type: 'localizedString', description: '예: SSR타입', validation: (r) => r.required() }),
    defineField({ name: 'priceText', title: '가격 문구', type: 'string', description: '예: 350,000 ~ 원' }),
    defineField({ name: 'perPersonFee', title: '인당 추가금 (원)', type: 'number' }),
    defineField({ name: 'baseDays', title: '기본 제작 기간 (일)', type: 'number' }),
    option('rushOptions'),
    defineField({ name: 'embedUrls', title: '예시 영상 유튜브 주소 (2개)', type: 'array', of: [{ type: 'url' }], validation: (r) => r.max(2) }),
    defineField({ name: 'order', title: '표시 순서', type: 'number' }),
  ],
  orderings: [{ title: '순서', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name.ko', subtitle: 'priceText' } },
});
