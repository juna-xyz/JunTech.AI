import type { LocalizedText } from '../../types/index.ts';
import type { CiscoDevice } from './ciscoCli.ts';
import type { MikrotikDevice } from './mikrotikCli.ts';

export type LabId =
  | 'mikrotik-interface'
  | 'mikrotik-route'
  | 'mikrotik-nat'
  | 'cisco-interface'
  | 'cisco-vlan'
  | 'cisco-route';

export type LabDevice = MikrotikDevice | CiscoDevice;

export interface LabNode {
  /** Shown in both languages, so it stays a device or product name. */
  name: string;
  detail?: string;
  icon: 'laptop' | 'switch' | 'router' | 'internet' | 'server';
}

export interface LabObjective<Device extends LabDevice = LabDevice> {
  id: string;
  label: LocalizedText;
  // Method syntax lets a vendor-specific scenario join the shared list without a cast.
  isMet(device: Device): boolean;
}

export interface LabScenario<Device extends LabDevice = LabDevice> {
  id: LabId;
  vendor: 'mikrotik' | 'cisco';
  level: 'basic' | 'intermediate';
  title: LocalizedText;
  /** What a user reports, in everyday words. */
  symptom: LocalizedText;
  /** What has to work at the end. */
  goal: LocalizedText;
  nodes: LabNode[];
  /** The link, counted from the left, that fails until the lab is solved. */
  brokenLink: number;
  /** From a gentle nudge to the exact command. */
  hints: LocalizedText[];
  /** Commands offered as one-tap suggestions. They only inspect, so they never give the answer away. */
  starters: string[];
  objectives: LabObjective<Device>[];
  createDevice(): Device;
  /** Addresses that answer a ping, given the current configuration. */
  canReach(device: Device, address: string): boolean;
}
