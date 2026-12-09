const { chromium } = require('playwright');
const { copyFile, mkdir, mkdtemp, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { dirname, join, resolve } = require('node:path');
const { setTimeout: sleep } = require('node:timers/promises');

const extension = resolve(__dirname, '..');
const viewport = { width: 1440, height: 900 };
const plot = new URL(process.env.ZETA_DEMO_PLOT ||
  'https://zeta-ai.io/ko/plots/1fe687a2-5b5a-49c9-8439-5c6fa1543cd8/profile');
const message = process.env.ZETA_DEMO_TEXT || '먼저 말할 게 있어. 어제 우리랑 같이 있던 사람, 사실 네 친형이야.';
const output = resolve(process.argv[2] || 'recordings/zeta-live-demo.webm');
const graphemes = new Intl.Segmenter('ko', { granularity: 'grapheme' });
const twoKeyVowels = new Set([9, 10, 11, 14, 15, 16, 19]);
const twoKeyFinals = new Set([3, 5, 6, 9, 10, 11, 12, 13, 14, 15, 18]);
const rhythm = [.88, 1.01, .93, 1.08, .95, 1.13];

function keystrokes(character) {
  const syllable = character.codePointAt(0) - 0xac00;
  if (syllable < 0 || syllable >= 11172) return 1;
  const vowel = Math.floor(syllable / 28) % 21;
  const final = syllable % 28;
  return 2 + Number(twoKeyVowels.has(vowel)) + Number(final !== 0) + Number(twoKeyFinals.has(final));
}

async function typeKorean(page, input, text) {
  await input.click();
  for (const [index, { segment }] of [...graphemes.segment(text)].entries()) {
    await sleep(200 * keystrokes(segment) * rhythm[index % rhythm.length]);
    await page.keyboard.insertText(segment);
    if (/[,.!?…]/u.test(segment)) await sleep(110);
  }
}

async function record() {
  if (plot.origin !== 'https://zeta-ai.io' || !/^\/ko\/plots\/[^/]+\/profile$/u.test(plot.pathname)) {
    throw new Error('ZETA_DEMO_PLOT은 제타의 공개 플롯 프로필 주소여야 합니다.');
  }
  const scratch = await mkdtemp(join(tmpdir(), 'record-zeta-'));
  let context;
  let recorded;
  let submitted = false;
  try {
    context = await chromium.launchPersistentContext(join(scratch, 'profile'), {
      channel: 'chromium',
      headless: false,
      viewport,
      locale: 'ko-KR',
      colorScheme: 'dark',
      reducedMotion: 'no-preference',
      args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`],
      recordVideo: { dir: scratch, size: viewport },
    });
    const page = context.pages()[0];
    recorded = await page.video().path();
    const recordingStart = Date.now();
    await page.goto(new URL('/ko', plot).href, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: '로그인', exact: true }).waitFor({ timeout: 30000 });
    await page.goto(plot.href, { waitUntil: 'domcontentloaded' });
    const startChat = page.getByRole('button', { name: '대화 시작하기', exact: true });
    await startChat.waitFor({ timeout: 30000 });
    const consent = page.getByRole('button', { name: '동의하기', exact: true });
    await consent.waitFor({ timeout: 4500 }).catch(error => {
      if (error.name !== 'TimeoutError') throw error;
    });
    if (await consent.isVisible()) {
      if (process.env.ZETA_DEMO_ACCEPT_PRIVACY === '1') {
        await consent.click();
      } else {
        console.log('Chromium 창의 제타 동의 화면을 검토하고 진행하면 시연을 시작합니다.');
      }
      await consent.waitFor({ state: 'hidden', timeout: 180000 });
    }
    const roomOpened = page.waitForURL(url => url.pathname.startsWith('/ko/rooms/'), { timeout: 30000 });
    await Promise.all([roomOpened, startChat.click()]);
    const room = page.frameLocator('iframe[title="scene"]');
    const input = room.locator('textarea:visible, [contenteditable="true"]:visible').first();
    await input.waitFor({ timeout: 30000 });
    const toggle = page.getByRole('switch', { name: '대사 연출', exact: true });
    await toggle.waitFor({ timeout: 8000 });
    console.log(`실제 제타 대화가 준비되었습니다. (${((Date.now() - recordingStart) / 1000).toFixed(1)}초)`);
    await sleep(650);
    await toggle.click();
    const typingStart = Date.now();
    await typeKorean(page, input, message);
    const keys = [...graphemes.segment(message)].reduce((total, { segment }) => total + keystrokes(segment), 0);
    console.log(`한글 입력 ${keys}타 · ${((Date.now() - typingStart) / 1000).toFixed(1)}초`);
    await sleep(350);
    await page.bringToFront();
    await room.getByRole('button', { name: 'Send', exact: true }).click();
    submitted = true;

    await room.locator('[data-zsr-inline]').first().waitFor({ timeout: 45000 });
    await room.getByRole('button', { name: 'Regenerate answers', exact: true }).last().waitFor({ timeout: 60000 });
    await room.locator('[data-zsr-inline] .scene[data-stream-state="revealing"]').first()
      .waitFor({ state: 'hidden', timeout: 30000 });
    await sleep(1800);
  } finally {
    try {
      await context?.close();
      if (recorded && submitted) {
        await mkdir(dirname(output), { recursive: true });
        await copyFile(recorded, output);
        console.log(output);
      }
    } finally {
      await rm(scratch, { recursive: true, force: true });
    }
  }
}

record().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
