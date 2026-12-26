interface ScanDeleteClient {
  scan(
    cursor: string,
    opts: { match: string; count: number },
  ): Promise<[string | number, string[]]>;
  del(...keys: string[]): Promise<unknown>;
}

/**
 * prefix로 시작하는 키를 SCAN으로 전부 찾아 지우고, 지운 개수를 돌려준다.
 *
 * Upstash의 SCAN 커서는 Number.MAX_SAFE_INTEGER를 넘을 수 있다. Number로 바꾸면 값이 뭉개져
 * 일부 키를 건너뛰므로(2026-12-26 local-elections:* 1,309개 중 312개 누락) 문자열 그대로 넘긴다.
 */
export async function deleteKeysByPrefix(
  client: ScanDeleteClient,
  prefix: string,
): Promise<number> {
  let cursor = '0';
  let deleted = 0;
  do {
    const [next, keys] = await client.scan(cursor, { match: `${prefix}*`, count: 1000 });
    if (keys.length > 0) {
      await client.del(...keys);
      deleted += keys.length;
    }
    cursor = String(next);
  } while (cursor !== '0');
  return deleted;
}
