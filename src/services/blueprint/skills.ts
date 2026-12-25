import type { BlueprintSkill, BlueprintState, SkillCategory } from '../../types/index.ts';

export const SKILL_CATEGORIES: SkillCategory[] = ['engineering', 'design', 'qa'];

export const BUILTIN_SKILLS: BlueprintSkill[] = [
  {
    id: 'ponytail',
    name: 'Ponytail',
    category: 'engineering',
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
];

export function getActiveSkills(
  state: Pick<BlueprintState, 'enabledSkillIds' | 'customSkills'>
): BlueprintSkill[] {
  return [...BUILTIN_SKILLS, ...state.customSkills].filter((skill) =>
    state.enabledSkillIds.includes(skill.id)
  );
}
