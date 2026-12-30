import type { BlueprintAgent, BlueprintSkill, BlueprintState, SkillCategory } from '../../types/index.ts';

export const SKILL_CATEGORIES: SkillCategory[] = ['engineering', 'design', 'qa'];

export const BUILTIN_SKILLS: BlueprintSkill[] = [
  {
    id: 'ponytail',
    name: 'Ponytail',
    category: 'engineering',
    source: 'DietrichGebert/ponytail',
    summary: 'Ship the smallest change that is still complete.',
    rules: [
      'Make the smallest change that fully solves the task.',
      'Reuse existing code, the standard library, and installed dependencies before adding anything new.',
      'Do not add abstractions, options, or layers for needs that do not exist yet.',
      'Prefer deleting code over adding code when both solve the problem.',
      'Add one small check for any non-trivial logic.',
      'Finish by stating what you skipped and which risks remain.',
    ],
  },
  {
    id: 'code-deslop',
    name: 'Code Deslop',
    category: 'engineering',
    summary: 'Remove noise from code without changing behavior.',
    rules: [
      'Remove comments that only repeat what the code says.',
      'Keep comments that explain a reason, an invariant, or a known shortcut.',
      'Remove dead code, unused imports, and leftover debug output that you introduced.',
      'Never change behavior while cleaning up.',
    ],
  },
  {
    id: 'ui-ux-pro-max',
    name: 'UI/UX Pro Max',
    category: 'design',
    source: 'nextlevelbuilder/ui-ux-pro-max-skill',
    summary: 'Meet the accessibility and responsiveness baseline.',
    rules: [
      'Keep text contrast at 4.5:1 or higher and keyboard focus clearly visible.',
      'Make every action reachable by keyboard, with touch targets of at least 44px.',
      'Use semantic color tokens instead of raw color values.',
      'Design mobile first and never allow horizontal page scroll.',
      'Use SVG icons, not emoji, for interface symbols.',
      'Provide explicit loading, empty, and error states.',
    ],
  },
  {
    id: 'impeccable',
    name: 'Impeccable',
    category: 'design',
    source: 'pbakaus/impeccable',
    summary: 'Match the polish to the kind of surface being built.',
    rules: [
      'Match ambition to the surface: tools need precision and restraint, promotional pages can be bolder.',
      'Respect the look described in this brief over your own defaults.',
      'Check the rendered interface at desktop and mobile sizes, not only the code.',
      'Collect visual issues and fix them in batches.',
      'Finish every screen. Leave no placeholder text, images, or dead controls.',
    ],
  },
  {
    id: 'frontend-design',
    name: 'Frontend Design',
    category: 'design',
    source: 'anthropics/skills',
    summary: 'Derive the visual direction from the subject.',
    rules: [
      'Derive palette, typography, and layout from the subject of the project.',
      'Avoid template tells: purple gradients, rows of identical cards, an uppercase label above every heading.',
      'Keep text lines under 80 characters.',
      'Give each screen one bold focal point and keep the rest quiet.',
      'Write interface text in active voice, and make each label say what happens.',
    ],
  },
  {
    id: 'emil-design-eng',
    name: 'Emil Design Engineering',
    category: 'design',
    source: 'emilkowalski/skills',
    summary: 'Use motion with purpose and restraint.',
    rules: [
      'Match motion to frequency: the more often an action is used, the less it should animate.',
      'Ease with cubic-bezier(0.23, 1, 0.32, 1) and never use ease-in for interface motion.',
      'Animate only transform and opacity.',
      'Give pressable elements immediate :active feedback.',
      'Put hover effects inside (hover: hover) and (pointer: fine).',
      'Respect prefers-reduced-motion.',
    ],
  },
  {
    id: 'design-taste-frontend',
    name: 'Design Taste Frontend',
    category: 'design',
    source: 'Leonxlnx/taste-skill',
    summary: 'Set clear design dials and break repetition.',
    rules: [
      'Decide the level of variance, motion, and density before designing, then stay consistent.',
      'Break up repeated card patterns with a different layout rhythm.',
      'Nest containers at most two levels deep.',
      'Never invent metrics, testimonials, or logos.',
      'Avoid neon glow, tilted cards, and scroll reveals on every element.',
    ],
  },
  {
    id: 'break-ui',
    name: 'Break UI',
    category: 'qa',
    source: 'emilkowalski/skills',
    summary: 'Test the interface with worst-case data.',
    rules: [
      'Test very long names, emails without spaces, and one-letter names.',
      'Test empty states, very large numbers, non-Latin text, and emoji.',
      'Fix every overflow, clipped label, and broken layout you find.',
      'Repeat the checks at 390px and 1440px.',
    ],
  },
  {
    id: 'a11y-debugging',
    name: 'A11y Debugging',
    category: 'qa',
    source: 'ChromeDevTools/chrome-devtools-mcp',
    summary: 'Audit accessibility on the rendered interface.',
    rules: [
      'Check landmarks and heading order.',
      'Complete every flow with the keyboard only.',
      'Trap focus inside dialogs, close them with Esc, and return focus to the opener.',
      'Bind a label to every form control.',
      'Measure contrast on the rendered result.',
      'Support reduced motion, higher contrast, and reduced transparency preferences.',
    ],
  },
  {
    id: 'test-driven-development',
    name: 'Test-Driven Development',
    category: 'engineering',
    source: 'obra/superpowers',
    summary: 'Let a failing test lead every change in behavior.',
    rules: [
      'Write one failing test for the next behavior before writing the code for it.',
      'Run it and confirm it fails because the behavior is missing, not because of a typo.',
      'Write the least code that makes it pass, then run the whole test suite.',
      'Clean up only while every test passes.',
      'Reproduce each bug with a failing test before fixing it.',
      'Test real behavior. Mock only what you cannot run, such as a paid external service.',
    ],
  },
  {
    id: 'systematic-debugging',
    name: 'Systematic Debugging',
    category: 'engineering',
    source: 'obra/superpowers',
    summary: 'Find the root cause before changing code.',
    rules: [
      'Read the full error and reproduce the problem before changing any code.',
      'Check what changed recently, then trace the wrong value back to where it started.',
      'State one likely cause and test it with the smallest possible change.',
      'Fix the cause, not the place where the symptom shows up.',
      'After three failed fixes, stop and question the design with the user.',
    ],
  },
  {
    id: 'api-and-interface-design',
    name: 'API Design',
    category: 'engineering',
    source: 'addyosmani/agent-skills',
    summary: 'Give every endpoint a clear and stable contract.',
    rules: [
      'Define the request and response types before writing the implementation.',
      'Use one error format and fitting HTTP status codes across all endpoints.',
      'Validate at the boundary, including responses from third-party services.',
      'Paginate every endpoint that returns a list.',
      'Extend an API by adding optional fields. Do not change or remove existing ones.',
      'Make writes that must not happen twice, such as payments, safe to retry with an idempotency key.',
    ],
  },
  {
    id: 'security-and-hardening',
    name: 'Security Hardening',
    category: 'engineering',
    source: 'addyosmani/agent-skills',
    summary: 'Treat every outside input as hostile.',
    rules: [
      'List where untrusted data enters the app and how each entry point could be misused.',
      'Validate all input on the server and use parameterized database queries.',
      'On every request, check that this user may access this specific record.',
      'Hash passwords with bcrypt, scrypt, or argon2. Keep sessions in httpOnly, secure, sameSite cookies.',
      'Never log or return secrets, tokens, or stack traces.',
      'Rate limit sign-in and costly endpoints, and allow only known origins in CORS.',
      'Audit dependencies before each release.',
    ],
  },
  {
    id: 'llm-app-patterns',
    name: 'LLM App Patterns',
    category: 'engineering',
    source: 'anthropics/claude-cookbooks',
    isGuide: true,
    summary: 'Build AI features that stay simple, safe, and measurable.',
    rules: [
      'Start with a single model call. Add tools, chains, or agents only when test results show they help.',
      'Keep a small set of test cases with expected results, and rerun it after every prompt or model change.',
      'Ask for structured output, check it against a schema, and treat it as untrusted input.',
      'Treat text from users, files, and web pages as data, never as instructions.',
      'Call the model from the server so the API key never reaches the browser.',
      'Set limits on tokens, retries, and agent steps, and log the cost of each request.',
      'Look up current model names and prices in the official documentation.',
    ],
  },
  {
    id: 'measured-experiments',
    name: 'Measured Experiments',
    category: 'engineering',
    source: 'karpathy/autoresearch',
    isGuide: true,
    summary: 'Improve a number through small, logged experiments.',
    rules: [
      'Agree on one metric and how it is measured, then do not change the measurement.',
      'Record a baseline before the first change.',
      'Change one thing at a time and measure it under the same conditions.',
      'Keep a change only when the gain is larger than the normal variation between runs. Otherwise revert it.',
      'When two versions score the same, keep the simpler one.',
      'Log every attempt, including the failed ones.',
      'Agree on a limit for time or attempts, and stop when it is reached.',
    ],
  },
  {
    id: 'verification-before-completion',
    name: 'Verify Before Done',
    category: 'qa',
    source: 'obra/superpowers',
    summary: 'Show proof before calling anything finished.',
    rules: [
      'Before saying something works, run the check that proves it and read the full output.',
      'Do not rely on an earlier run, a partial check, or the word of another agent.',
      'Compare the result with this brief line by line.',
      'For a bug fix, repeat the original steps and confirm the problem is gone.',
      'Report failed and skipped checks as they are.',
    ],
  },
  {
    id: 'requesting-code-review',
    name: 'Code Review',
    category: 'qa',
    source: 'obra/superpowers',
    summary: 'Get a fresh look at the changes before finishing.',
    rules: [
      'Before finishing, have the full diff reviewed against this brief, by a separate subagent if your tool has them.',
      'Give the reviewer the requirements and the diff, not the whole conversation.',
      'Look for bugs, missing requirements, and security gaps first, and style last.',
      'Confirm each finding in the code before acting on it.',
      'Fix serious findings now and list the minor ones for the user.',
    ],
  },
  {
    id: 'performance-optimization',
    name: 'Performance',
    category: 'qa',
    source: 'addyosmani/agent-skills',
    summary: 'Measure first, then fix the real bottleneck.',
    rules: [
      'Measure before optimizing, and work only on the bottleneck the numbers show.',
      'Avoid one database query per row, and never load a list without a limit.',
      'Give images a width and height, a modern format, and lazy loading below the first screen.',
      'Split code by page and load heavy features only when they are used.',
      'Measure again the same way, and revert changes that did not help.',
    ],
  },
  {
    id: 'shipping-and-launch',
    name: 'Safe Launch',
    category: 'qa',
    source: 'addyosmani/agent-skills',
    summary: 'Release with a check before and a way back.',
    rules: [
      'Deploy only after the user approves it.',
      'Confirm that tests, build, environment variables, and database migrations are ready.',
      'Try the main flow on a preview deployment first.',
      'Write down how to roll back before releasing.',
      'After the release, check the live site and the error logs.',
      'If users are affected, roll back first and investigate afterwards.',
    ],
  },
];

export function getActiveSkills(
  state: Pick<BlueprintState, 'enabledSkillIds' | 'customSkills'>
): BlueprintSkill[] {
  return [...BUILTIN_SKILLS, ...state.customSkills].filter((skill) =>
    state.enabledSkillIds.includes(skill.id)
  );
}

/**
 * One command per source repository, in the order the skills appear.
 * They are for the user to run: the CLI installs without asking when an agent runs it.
 */
export function getInstallCommands(skills: BlueprintSkill[], agent: BlueprintAgent): string[] {
  const idsBySource = new Map<string, string[]>();
  for (const { id, source, isGuide } of skills) {
    if (source && !isGuide) idsBySource.set(source, [...(idsBySource.get(source) ?? []), id]);
  }
  return [...idsBySource].map(([source, ids]) => `npx skills add ${source} --skill ${ids.join(' ')} --agent ${agent}`);
}
