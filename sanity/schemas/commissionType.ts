import { defineField, defineType } from 'sanity';
import { youtubeId } from '../../lib/site-config';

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
          defineField({ name: 'extraFeeJa', title: '추가금 (엔)', type: 'number', description: '일본어 화면에 표시됩니다. 비워 두면 일본어 화면에도 원화로 표시됩니다.', validation: (r) => r.min(0) }),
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
    defineField({ name: 'name', title: '타입 이름', type: 'localizedString', description: '예: SSR타입. 영상 정보의 "세부 분류"와 같은 이름이면 예시 영상이 자동으로 연결됩니다.', validation: (r) => r.required() }),
    defineField({ name: 'badge', title: '라벨', type: 'localizedString', description: '타입 이름 옆에 붙는 짧은 문구. 예: 추천. 비워 두면 표시하지 않습니다.' }),
    defineField({ name: 'description', title: '타입 설명', type: 'localizedString', description: '어떤 영상에 어울리는지 한두 문장.' }),
    defineField({ name: 'priceText', title: '가격 문구', type: 'string', description: '예: 350,000 ~ 원' }),
    defineField({ name: 'priceTextJa', title: '가격 (엔)', type: 'string', description: '일본어 화면에 표시됩니다. 엔화 금액만 입력하세요. 예: 38,000. 비워 두면 일본어 화면에도 원화로 표시됩니다.' }),
    defineField({ name: 'perPersonFee', title: '인당 추가금 (원)', type: 'number' }),
    defineField({ name: 'perPersonFeeJa', title: '인당 추가금 (엔)', type: 'number', description: '일본어 화면에 표시됩니다. 비워 두면 일본어 화면에도 원화로 표시됩니다.', validation: (r) => r.min(0) }),
    defineField({ name: 'baseDays', title: '기본 제작 기간 (일)', type: 'number' }),
    option('rushOptions'),
    defineField({
      name: 'embedUrls',
      title: '예시 영상 유튜브 주소 (2개)',
      type: 'array',
      of: [{ type: 'url', validation: (r) => r.custom((v) => !v || youtubeId(String(v)) ? true : '유튜브 영상 주소를 입력해 주세요') }],
      description: '제목과 태그는 유튜브에서 가져옵니다. "영상 정보"에 등록한 영상이면 거기 입력한 내용이 우선합니다. 비워 두면 세부 분류가 이 타입 이름과 같은 최근 영상 2개가 표시됩니다.',
      validation: (r) => r.max(2).unique(),
    }),
    defineField({ name: 'order', title: '표시 순서', type: 'number' }),
  ],
  orderings: [{ title: '순서', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name.ko', subtitle: 'priceText' } },
});
