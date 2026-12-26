import { describe, expect, it } from 'vitest';
import { deleteKeysByPrefix } from './scan-delete';

/** 커서가 정확히 일치할 때만 다음 쪽을 주는 가짜 Redis */
function fakeClient(pages: Record<string, [string, string[]]>) {
  const deleted: string[] = [];
  return {
    deleted,
    scan: async (cursor: string): Promise<[string, string[]]> => pages[cursor] ?? ['0', []],
    del: async (...keys: string[]) => deleted.push(...keys),
  };
}

describe('deleteKeysByPrefix', () => {
  it('안전한 정수 범위를 넘는 커서에서도 모든 쪽을 지운다', async () => {
    const big = '9223372036854775807';
    expect(String(Number(big))).not.toBe(big); // Number 변환이면 두 번째 쪽을 놓친다
    const client = fakeClient({ '0': [big, ['a:1', 'a:2']], [big]: ['0', ['a:3']] });
    expect(await deleteKeysByPrefix(client, 'a:')).toBe(3);
    expect(client.deleted).toEqual(['a:1', 'a:2', 'a:3']);
  });

  it('중간에 빈 쪽이 있어도 커서가 0이 될 때까지 계속한다', async () => {
    const client = fakeClient({ '0': ['7', []], '7': ['0', ['a:1']] });
    expect(await deleteKeysByPrefix(client, 'a:')).toBe(1);
  });
});
