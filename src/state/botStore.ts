import { create } from 'zustand';
import {
  DEMO_BOTS,
  DEMO_CALLOUTS,
  DEMO_DONE_LOG,
  type BotId,
} from '../data/demoBots';
import { RING_SLOTS, YOU_HOME } from '../theme/tokens';
import { quadraticControl, quadraticPoint, walkDurationMs, type Point } from '../utils/paths';

export type BotActivity = 'idle' | 'working' | 'walkingToUser' | 'atUser' | 'walkingHome';
export type Attention = 'none' | 'needsYou' | 'done';

export type BotMessage = {
  id: string;
  text: string;
  at: number;
};

export type WalkPath = {
  from: Point;
  control: Point;
  to: Point;
  durationMs: number;
  startedAt: number;
};

export type Bot = {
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
  activity: BotActivity;
  attention: Attention;
  callout: string | null;
  x: number;
  y: number;
  facing: 1 | -1;
  slotIndex: number | null;
  walk: WalkPath | null;
  messages: BotMessage[];
};

export type DoneLogItem = {
  id: string;
  botId: BotId;
  summary: string;
  time: string;
};

export type InboxItem = {
  id: string;
  botId: BotId;
  title: string;
  body: string;
  kind: 'needsYou' | 'done';
};

type BotStore = {
  bots: Bot[];
  selectedBotId: BotId | null;
  doneLog: DoneLogItem[];
  inbox: InboxItem[];
  ambientEnabled: boolean;
  composerDraft: string;
  selectBot: (id: BotId | null) => void;
  setComposerDraft: (text: string) => void;
  sendMessage: (text: string) => void;
  sendBotToUser: (id: BotId, attention?: Attention) => void;
  sendBotHome: (id: BotId) => void;
  sendWaitingBotsHome: () => void;
  sendRandomBotToUser: () => void;
  toggleAmbient: () => void;
  tickAmbient: () => void;
  resetDemo: () => void;
  dismissInboxItem: (id: string) => void;
  markSeenAndSendHome: (id: BotId) => void;
};

const walkTimers = new Map<string, ReturnType<typeof setTimeout>>();

function clearWalkTimer(id: string) {
  const timer = walkTimers.get(id);
  if (timer) {
    clearTimeout(timer);
    walkTimers.delete(id);
  }
}

function clearAllWalkTimers() {
  walkTimers.forEach((timer) => clearTimeout(timer));
  walkTimers.clear();
}

function initialBots(): Bot[] {
  return DEMO_BOTS.map((def) => {
    const workingIds: BotId[] = ['mint', 'atlas', 'nova', 'juno', 'pip', 'bolt', 'scout', 'rex'];
    const isWorking = workingIds.includes(def.id);
    const attention: Attention = def.id === 'quill' ? 'done' : def.id === 'sage' ? 'needsYou' : 'none';
    return {
      ...def,
      activity: isWorking ? 'working' : 'idle',
      attention,
      callout: DEMO_CALLOUTS[def.id] ?? null,
      x: def.homeX,
      y: def.homeY,
      facing: 1,
      slotIndex: null,
      walk: null,
      messages: [],
    };
  });
}

function initialInbox(): InboxItem[] {
  return [
    {
      id: 'inbox-quill',
      botId: 'quill',
      title: 'Quill finished a draft',
      body: 'The village story is ready for you to read.',
      kind: 'done',
    },
    {
      id: 'inbox-sage',
      botId: 'sage',
      title: 'Sage needs a yes or no',
      body: 'Tea House restock is waiting on your approval.',
      kind: 'needsYou',
    },
  ];
}

function initialDoneLog(): DoneLogItem[] {
  return DEMO_DONE_LOG.map((item, index) => ({
    id: `done-${index}`,
    ...item,
  }));
}

export function currentBotPoint(bot: Bot): Point {
  if (!bot.walk) return { x: bot.x, y: bot.y };
  const elapsed = Date.now() - bot.walk.startedAt;
  const t = Math.min(1, Math.max(0, elapsed / bot.walk.durationMs));
  return quadraticPoint(bot.walk.from, bot.walk.control, bot.walk.to, t);
}

function occupySlot(bots: Bot[]): number | null {
  const used = new Set(bots.map((bot) => bot.slotIndex).filter((slot): slot is number => slot !== null));
  for (let i = 0; i < RING_SLOTS.length; i += 1) {
    if (!used.has(i)) return i;
  }
  return null;
}

function statusFor(bot: Bot): string {
  if (bot.activity === 'walkingToUser' || bot.activity === 'walkingHome') return 'walking';
  if (bot.activity === 'atUser') return bot.attention === 'done' ? 'done' : 'waiting';
  if (bot.activity === 'working') return bot.statusLabel === 'idle' || bot.statusLabel === 'ready' ? 'working' : bot.statusLabel;
  return 'idle';
}

export function botStatusLabel(bot: Bot): string {
  return statusFor(bot);
}

export function activeBotCount(bots: Bot[]): number {
  return bots.filter((bot) => bot.activity === 'working' || bot.activity === 'walkingToUser' || bot.activity === 'walkingHome' || bot.activity === 'atUser').length;
}

export const useBotStore = create<BotStore>((set, get) => ({
  bots: initialBots(),
  selectedBotId: 'scout',
  doneLog: initialDoneLog(),
  inbox: initialInbox(),
  ambientEnabled: true,
  composerDraft: '',

  selectBot: (id) => set({ selectedBotId: id }),
  setComposerDraft: (text) => set({ composerDraft: text }),

  sendMessage: (text) => {
    const trimmed = text.trim();
    const selected = get().selectedBotId;
    if (!trimmed || !selected) return;
    const now = Date.now();
    set((state) => ({
      composerDraft: '',
      bots: state.bots.map((bot) => {
        if (bot.id !== selected) return bot;
        return {
          ...bot,
          activity: bot.activity === 'atUser' || bot.activity === 'walkingToUser' ? bot.activity : 'working',
          statusLabel: 'working',
          callout: trimmed.length > 18 ? `${trimmed.slice(0, 16)}…` : trimmed,
          messages: [...bot.messages, { id: `msg-${now}`, text: trimmed, at: now }],
        };
      }),
    }));

    const bot = get().bots.find((item) => item.id === selected);
    if (bot && (bot.activity === 'atUser' || bot.activity === 'idle' || bot.activity === 'working')) {
      setTimeout(() => {
        const current = get().bots.find((item) => item.id === selected);
        if (!current) return;
        if (current.activity === 'atUser') {
          get().sendBotHome(selected);
        } else if (current.activity === 'working' && current.attention === 'none') {
          set((state) => ({
            bots: state.bots.map((item) =>
              item.id === selected
                ? { ...item, activity: 'idle', statusLabel: 'idle', callout: DEMO_CALLOUTS[selected] ?? null }
                : item,
            ),
          }));
        }
      }, 4200);
    }
  },

  sendBotToUser: (id, attention = 'needsYou') => {
    const state = get();
    const bot = state.bots.find((item) => item.id === id);
    if (!bot || bot.activity === 'walkingToUser' || bot.activity === 'atUser') return;
    const slotIndex = occupySlot(state.bots);
    if (slotIndex === null) return;
    const slot = RING_SLOTS[slotIndex];
    const from = currentBotPoint(bot);
    const to = { x: slot.x, y: slot.y };
    const durationMs = walkDurationMs(from, to);
    const walk: WalkPath = {
      from,
      control: quadraticControl(from, to),
      to,
      durationMs,
      startedAt: Date.now(),
    };
    clearWalkTimer(id);
    set({
      bots: state.bots.map((item) =>
        item.id === id
          ? {
              ...item,
              activity: 'walkingToUser',
              attention,
              slotIndex,
              walk,
              facing: to.x >= from.x ? 1 : -1,
              callout: attention === 'done' ? item.callout ?? 'done!' : item.callout ?? 'need you',
            }
          : item,
      ),
    });
    walkTimers.set(
      id,
      setTimeout(() => {
        walkTimers.delete(id);
        set((current) => ({
          bots: current.bots.map((item) =>
            item.id === id
              ? {
                  ...item,
                  activity: 'atUser',
                  x: to.x,
                  y: to.y,
                  walk: null,
                }
              : item,
          ),
          inbox: current.inbox.some((entry) => entry.botId === id)
            ? current.inbox
            : [
                {
                  id: `inbox-${id}-${Date.now()}`,
                  botId: id,
                  title: attention === 'done' ? `${bot.name} finished a task` : `${bot.name} needs you`,
                  body:
                    attention === 'done'
                      ? `${bot.name} walked over with a finished result.`
                      : `${bot.name} is waiting by the main house.`,
                  kind: attention === 'done' ? 'done' : 'needsYou',
                },
                ...current.inbox,
              ],
        }));
      }, durationMs),
    );
  },

  sendBotHome: (id) => {
    const bot = get().bots.find((item) => item.id === id);
    if (!bot || bot.activity === 'walkingHome') return;
    if (bot.activity === 'idle' || bot.activity === 'working') {
      set((state) => ({
        bots: state.bots.map((item) =>
          item.id === id ? { ...item, attention: 'none', callout: DEMO_CALLOUTS[id] ?? null } : item,
        ),
        inbox: state.inbox.filter((entry) => entry.botId !== id),
      }));
      return;
    }
    const from = currentBotPoint(bot);
    const to = { x: bot.homeX, y: bot.homeY };
    const durationMs = walkDurationMs(from, to);
    const walk: WalkPath = {
      from,
      control: quadraticControl(from, to),
      to,
      durationMs,
      startedAt: Date.now(),
    };
    clearWalkTimer(id);
    set((state) => ({
      bots: state.bots.map((item) =>
        item.id === id
          ? {
              ...item,
              activity: 'walkingHome',
              walk,
              facing: to.x >= from.x ? 1 : -1,
              callout: null,
            }
          : item,
      ),
    }));
    walkTimers.set(
      id,
      setTimeout(() => {
        walkTimers.delete(id);
        set((state) => ({
          bots: state.bots.map((item) =>
            item.id === id
              ? {
                  ...item,
                  activity: 'idle',
                  attention: 'none',
                  statusLabel: 'idle',
                  x: to.x,
                  y: to.y,
                  slotIndex: null,
                  walk: null,
                  callout: null,
                }
              : item,
          ),
          inbox: state.inbox.filter((entry) => entry.botId !== id),
        }));
      }, durationMs),
    );
  },

  sendWaitingBotsHome: () => {
    get()
      .bots.filter((bot) => bot.activity === 'atUser' || bot.activity === 'walkingToUser' || bot.attention !== 'none')
      .forEach((bot) => get().sendBotHome(bot.id));
  },

  sendRandomBotToUser: () => {
    const candidates = get().bots.filter(
      (bot) => bot.activity === 'idle' || bot.activity === 'working',
    );
    if (candidates.length === 0) return;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    const attention: Attention = Math.random() > 0.5 ? 'done' : 'needsYou';
    get().sendBotToUser(pick.id, attention);
  },

  toggleAmbient: () => set((state) => ({ ambientEnabled: !state.ambientEnabled })),

  tickAmbient: () => {
    if (!get().ambientEnabled) return;
    const featured = new Set(['scout', 'pip', 'quill', 'sage']);
    const candidates = get().bots.filter(
      (bot) => (bot.activity === 'idle' || bot.activity === 'working') && !featured.has(bot.id),
    );
    if (candidates.length === 0) return;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    set((state) => ({
      bots: state.bots.map((bot) => {
        if (bot.id !== pick.id) return bot;
        const nextWorking = bot.activity !== 'working';
        return {
          ...bot,
          activity: nextWorking ? 'working' : 'idle',
          statusLabel: nextWorking ? (bot.tool === 'search' ? 'researching' : 'working') : 'idle',
        };
      }),
    }));
  },

  resetDemo: () => {
    clearAllWalkTimers();
    set({
      bots: initialBots(),
      selectedBotId: 'scout',
      doneLog: initialDoneLog(),
      inbox: initialInbox(),
      ambientEnabled: true,
      composerDraft: '',
    });
  },

  dismissInboxItem: (id) => set((state) => ({ inbox: state.inbox.filter((item) => item.id !== id) })),

  markSeenAndSendHome: (id) => {
    get().sendBotHome(id);
    set((state) => ({ inbox: state.inbox.filter((item) => item.botId !== id) }));
  },
}));

export function youAnchor(): Point {
  return { x: YOU_HOME.x, y: YOU_HOME.y };
}
