import React from 'react';
import type { ActiveTab } from '../../types';

/**
 * One short session per free corner. Names and addresses match the examples used in each area.
 * CySec and Network only have three free lines at the top, beside their tabs. Lines at the bottom
 * stay within 14 characters, which fits next to the content on a 1440px screen.
 */
const SESSIONS: Record<ActiveTab, { top: string; bottom: string }> = {
  home: {
    top: `$ whoami
learner
$ ls ~/juntech
blueprint  cysec  network
$ cat motto.txt
Think before you click.
$ ping -c 1 192.168.10.1
1 received, 0% packet loss
$ echo $?
0`,
    bottom: `$ cd juntech
$ pnpm i
$ pnpm dev
$ pnpm test
$ pnpm build
$ git push`,
  },
  blueprint: {
    top: `# Kas Warung
## Goal
## Users
## Scope
- [x] One clear idea
- [x] Three features
- [ ] The rest, later
## Stack
Next.js, TypeScript`,
    bottom: `## Roadmap
1. Next.js
2. Layout
3. Database
4. Sign-in
5. Debt list
6. Tests
7. Deploy`,
  },
  cysec: {
    top: `$ grep -Eo 'https?://\\S+' chat.txt
https://bank-aman.example
# read it, never open it`,
    bottom: `00 02 01
01 02 11
52 04 5814
53 03 360
58 02 ID
59 08 KOPI ARI
60 07 BANDUNG`,
  },
  network: {
    top: `[admin@R1] > /ip address print
0 192.168.10.1/24  bridge
1 10.0.0.2/30      ether1`,
    bottom: `R1# sh ip ro
S* 0.0.0.0/0
C 10.0.0.0/30
C 10.0.10.0/24
C 10.0.20.0/24
R1# sh clock`,
  },
};

/**
 * Faint terminal text in the two corners the engraving leaves empty. It is plain CSS that never
 * moves, so it costs nothing after the first paint. The text sits in ::before, where search in
 * page, copying, and screen readers do not pick it up.
 */
export const TerminalBackdrop: React.FC<{ tab: ActiveTab }> = ({ tab }) => (
  <>
    {/* Scrolls away with the page, so it never ends up behind other text. */}
    <div aria-hidden="true" className="backdrop terminal-text terminal-top" data-code={SESSIONS[tab].top} />
    <div aria-hidden="true" className="backdrop pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh">
      <div className="terminal-text terminal-bottom" data-code={SESSIONS[tab].bottom} />
    </div>
  </>
);
