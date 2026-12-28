import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';

const HN_URL = 'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=8';
const DEV_URL = 'https://dev.to/api/articles?per_page=6&top=1';
const MINUTE = 60 * 1000;

// The handler caches at module level, so every test needs its own copy.
let copies = 0;
async function load() {
  const module = (await import(
    `../server/techFeedHandler.ts?case=${copies++}`
  )) as typeof import('../server/techFeedHandler.ts');
  return module.handleTechFeed;
}

const story = (slug: string) => ({ title: `Story ${slug}`, url: `https://example.com/${slug}` });

const mockFeed = (t: TestContext, hits: unknown[], articles: unknown[]) =>
  t.mock.method(globalThis, 'fetch', async (input: string) =>
    Response.json(input === HN_URL ? { hits } : articles)
  );

test('asks exactly the two fixed upstreams, with a timeout and no redirects', async (t) => {
  const fetchMock = mockFeed(t, [], []);
  await (await load())();
  const calls = fetchMock.mock.calls.map((call) => call.arguments as unknown as [string, RequestInit]);
  assert.deepEqual(calls.map(([url]) => url).sort(), [DEV_URL, HN_URL]);
  for (const [, init] of calls) {
    assert.ok(init.signal instanceof AbortSignal);
    assert.equal(init.redirect, 'error');
  }
});

test('keeps only id, title, url, and source from both sources', async (t) => {
  mockFeed(
    t,
    [{ ...story('hn'), author: 'someone', points: 9, story_text: '<script></script>' }],
    [{ ...story('dev'), id: 7, body_html: '<img>', user: { name: 'someone' } }]
  );
  const res = await (await load())();
  assert.equal(res.status, 200);
  assert.equal(res.payload.available, true);
  assert.equal(new Date(res.payload.updatedAt as string).toISOString(), res.payload.updatedAt);
  assert.deepEqual(res.payload.items, [
    { id: 'https://example.com/hn', title: 'Story hn', url: 'https://example.com/hn', source: 'Hacker News' },
    { id: 'https://example.com/dev', title: 'Story dev', url: 'https://example.com/dev', source: 'DEV' },
  ]);
});

test('rejects unsafe links, missing titles, and junk entries', async (t) => {
  const longest = story('a'.repeat(480));
  assert.equal(longest.url.length, 500);
  const badUrls = [
    undefined,
    null,
    42,
    'not a url',
    'http://example.com/a',
    'javascript:alert(1)',
    'data:text/html,hi',
    'https://user:pw@example.com/a',
    'https://user@example.com/a',
    `https://example.com/${'a'.repeat(481)}`,
  ].map((url) => ({ title: 'Bad link', url }));
  const badTitles = [undefined, null, 42, ['list'], '', '   ', '\u200b\u202e'].map((title, index) => ({
    title,
    url: `https://example.com/title-${index}`,
  }));
  mockFeed(t, [null, 'text', 7, ...badUrls, ...badTitles, { title: 'Longest', url: longest.url }], [null]);
  const res = await (await load())();
  assert.deepEqual(res.payload.items.map((item) => item.url), [longest.url]);
});

test('cleans titles and shortens long ones', async (t) => {
  const titles = [
    '  Two \n\t spaced\u00a0\u2028 words  ',
    '\u0000Safe\u001b \u009f\u200b \u202eevil\u2066 \u{e0041}\u061c\ufefftitle\u200f',
    'a'.repeat(120),
    'a'.repeat(121),
    'word '.repeat(40),
  ];
  mockFeed(t, titles.map((title, index) => ({ title, url: `https://example.com/${index}` })), []);
  const [spaced, hidden, exact, over, words] = (await (await load())()).payload.items.map((item) => item.title);
  assert.equal(spaced, 'Two spaced words');
  assert.equal(hidden, 'Safe evil title');
  assert.equal(exact, 'a'.repeat(120));
  assert.equal(over, `${'a'.repeat(119)}…`);
  assert.ok(words.endsWith('…'));
  assert.ok(words.length <= 120);
});

test('never cuts an emoji in half when shortening a title', async (t) => {
  // 118 letters place the cut between the two UTF-16 halves of the emoji.
  mockFeed(t, [{ title: `${'a'.repeat(118)}😀 and more`, url: 'https://example.com/emoji' }], []);
  const [{ title }] = (await (await load())()).payload.items;
  assert.ok(title.endsWith('…'));
  assert.ok(title.length <= 120);
  assert.doesNotMatch(title, /\p{Surrogate}/u);
});

test('one failing upstream still returns the other source', async (t) => {
  const body = (url: string) => (url === HN_URL ? { hits: [story('hn')] } : [story('dev')]);
  const failures: Record<string, (url: string) => Response> = {
    'rejected fetch': () => {
      throw new TypeError('fetch failed');
    },
    'HTTP 500': (url) => Response.json(body(url), { status: 500 }),
    'wrong shape': () => Response.json({ unexpected: true }),
    'null body': () => Response.json(null),
    'not JSON': () => new Response('<html>'),
  };
  for (const [name, fail] of Object.entries(failures)) {
    for (const [broken, survivor] of [[HN_URL, 'DEV'], [DEV_URL, 'Hacker News']]) {
      const mock = t.mock.method(globalThis, 'fetch', async (input: string) =>
        input === broken ? fail(input) : Response.json(body(input))
      );
      const res = await (await load())();
      assert.equal(res.payload.available, true, name);
      assert.deepEqual(res.payload.items.map((item) => item.source), [survivor], name);
      mock.mock.restore();
    }
  }
});

test('both upstreams failing still answers 200 with an empty feed', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('down', { status: 500 }));
  assert.deepEqual(await (await load())(), {
    status: 200,
    payload: { available: false, items: [], updatedAt: null },
  });
});

test('serves the cache for five minutes, then fetches again', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 0, 1) });
  const fetchMock = mockFeed(t, [story('a')], []);
  const handle = await load();
  const first = await handle();
  t.mock.timers.tick(5 * MINUTE - 1);
  assert.deepEqual(await handle(), first);
  assert.equal(fetchMock.mock.callCount(), 2);
  t.mock.timers.tick(2);
  const second = await handle();
  assert.equal(fetchMock.mock.callCount(), 4);
  assert.notEqual(second.payload.updatedAt, first.payload.updatedAt);
});

test('keeps the old items and their old date when a refresh fails', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 0, 1) });
  let down = false;
  const fetchMock = t.mock.method(globalThis, 'fetch', async (input: string) =>
    down ? new Response('down', { status: 503 }) : Response.json(input === HN_URL ? { hits: [story('a')] } : [])
  );
  const handle = await load();
  const first = await handle();
  down = true;
  t.mock.timers.tick(6 * MINUTE);
  assert.deepEqual(await handle(), first);
  assert.equal(fetchMock.mock.callCount(), 4);
});

test('concurrent calls on an empty cache share one pair of requests', async (t) => {
  const fetchMock = mockFeed(t, [story('a')], []);
  const handle = await load();
  const [first, second, third] = await Promise.all([handle(), handle(), handle()]);
  assert.equal(fetchMock.mock.callCount(), 2);
  assert.deepEqual(second, first);
  assert.deepEqual(third, first);
});

test('lists a link only once, even when both sources share it', async (t) => {
  mockFeed(t, [story('same'), story('same')], [{ title: 'Other title', url: story('same').url }]);
  const res = await (await load())();
  assert.deepEqual(res.payload.items.map((item) => item.url), [story('same').url]);
});
