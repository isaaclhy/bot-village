import type { ImageSourcePropType } from 'react-native';

export type BotId =
  | 'mint'
  | 'atlas'
  | 'nova'
  | 'coco'
  | 'juno'
  | 'quill'
  | 'pip'
  | 'bolt'
  | 'koda'
  | 'sage'
  | 'scout'
  | 'rex';

export type DemoBotDef = {
  id: BotId;
  name: string;
  color: string;
  homeX: number;
  homeY: number;
  height: number;
  aspect: number;
  location: string;
  task: string;
  tool: string;
  statusLabel: string;
};

export const SPRITES: Record<BotId | 'you', ImageSourcePropType> = {
  atlas: require('../../assets/village/sprites/atlas.png'),
  bolt: require('../../assets/village/sprites/bolt.png'),
  coco: require('../../assets/village/sprites/coco.png'),
  juno: require('../../assets/village/sprites/juno.png'),
  koda: require('../../assets/village/sprites/koda.png'),
  mint: require('../../assets/village/sprites/mint.png'),
  nova: require('../../assets/village/sprites/nova.png'),
  pip: require('../../assets/village/sprites/pip.png'),
  quill: require('../../assets/village/sprites/quill.png'),
  rex: require('../../assets/village/sprites/rex.png'),
  sage: require('../../assets/village/sprites/sage.png'),
  scout: require('../../assets/village/sprites/scout.png'),
  you: require('../../assets/village/sprites/you.png'),
};

export const VILLAGE_BG = require('../../assets/village/bg_organic.png');

export const DEMO_BOTS: DemoBotDef[] = [
  {
    id: 'mint',
    name: 'Mint',
    color: '#3fbf5a',
    homeX: 40,
    homeY: 338,
    height: 29,
    aspect: 25.96 / 29,
    location: 'Herb Garden',
    task: 'watering seedlings',
    tool: 'garden',
    statusLabel: 'working',
  },
  {
    id: 'atlas',
    name: 'Atlas',
    color: '#1fb5b0',
    homeX: 106,
    homeY: 302,
    height: 29,
    aspect: 25.96 / 29,
    location: 'Map Room',
    task: 'charting routes',
    tool: 'maps',
    statusLabel: 'working',
  },
  {
    id: 'nova',
    name: 'Nova',
    color: '#9b6ad6',
    homeX: 30,
    homeY: 420,
    height: 29,
    aspect: 25.85 / 29,
    location: 'Night Desk',
    task: 'drafting notes',
    tool: 'write',
    statusLabel: 'working',
  },
  {
    id: 'coco',
    name: 'Coco',
    color: '#8a5a3c',
    homeX: 36,
    homeY: 506,
    height: 29,
    aspect: 26.77 / 29,
    location: 'Cocoa Hut',
    task: 'resting',
    tool: 'idle',
    statusLabel: 'idle',
  },
  {
    id: 'juno',
    name: 'Juno',
    color: '#f08ac0',
    homeX: 114,
    homeY: 482,
    height: 29,
    aspect: 25.85 / 29,
    location: 'Mail Cottage',
    task: 'sorting letters',
    tool: 'inbox',
    statusLabel: 'working',
  },
  {
    id: 'quill',
    name: 'Quill',
    color: '#f05252',
    homeX: 128,
    homeY: 570,
    height: 29,
    aspect: 25.85 / 29,
    location: 'Story Loft',
    task: 'draft ready',
    tool: 'write',
    statusLabel: 'ready',
  },
  {
    id: 'pip',
    name: 'Pip',
    color: '#f5a623',
    homeX: 292,
    homeY: 302,
    height: 29,
    aspect: 26.77 / 29,
    location: 'Bakery',
    task: 'proofing dough',
    tool: 'timer',
    statusLabel: 'working',
  },
  {
    id: 'bolt',
    name: 'Bolt',
    color: '#f08a2a',
    homeX: 348,
    homeY: 346,
    height: 29,
    aspect: 25.85 / 29,
    location: 'Workshop',
    task: 'tuning gears',
    tool: 'build',
    statusLabel: 'working',
  },
  {
    id: 'koda',
    name: 'Koda',
    color: '#c4623a',
    homeX: 352,
    homeY: 426,
    height: 29,
    aspect: 26.77 / 29,
    location: 'Trail Shed',
    task: 'resting',
    tool: 'idle',
    statusLabel: 'idle',
  },
  {
    id: 'sage',
    name: 'Sage',
    color: '#8aa85a',
    homeX: 232,
    homeY: 556,
    height: 29,
    aspect: 25.96 / 29,
    location: 'Tea House',
    task: 'waiting on approval',
    tool: 'review',
    statusLabel: 'waiting',
  },
  {
    id: 'scout',
    name: 'Scout',
    color: '#3b82f6',
    homeX: 250,
    homeY: 516,
    height: 30,
    aspect: 26.85 / 30,
    location: 'Tokyo Ramen',
    task: 'researching',
    tool: 'search',
    statusLabel: 'researching',
  },
  {
    id: 'rex',
    name: 'Rex',
    color: '#6a5ad6',
    homeX: 352,
    homeY: 512,
    height: 29,
    aspect: 26.77 / 29,
    location: 'Lookout',
    task: 'watching feeds',
    tool: 'scan',
    statusLabel: 'working',
  },
];

export const DEMO_CALLOUTS: Partial<Record<BotId, string>> = {
  scout: 'found 5 spots!',
  pip: '40%',
  quill: 'ready!',
};

export const DEMO_DONE_LOG: { botId: BotId; summary: string; time: string }[] = [
  { botId: 'atlas', summary: 'Mapped the morning delivery loop', time: '8:12 AM' },
  { botId: 'mint', summary: 'Watered the herb beds', time: '8:40 AM' },
  { botId: 'juno', summary: 'Sorted overnight letters', time: '9:05 AM' },
  { botId: 'bolt', summary: 'Replaced the mill gear', time: '9:28 AM' },
  { botId: 'nova', summary: 'Filed last night’s notes', time: '9:51 AM' },
  { botId: 'rex', summary: 'Cleared the lookout queue', time: '10:14 AM' },
  { botId: 'pip', summary: 'Started the second bake', time: '10:36 AM' },
  { botId: 'scout', summary: 'Saved three ramen leads', time: '11:02 AM' },
  { botId: 'sage', summary: 'Brewed the welcome tea', time: '11:27 AM' },
  { botId: 'coco', summary: 'Restocked cocoa tins', time: '12:08 PM' },
  { botId: 'koda', summary: 'Packed the trail kit', time: '12:41 PM' },
  { botId: 'quill', summary: 'Finished the village story draft', time: '1:16 PM' },
];
