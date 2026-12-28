// The assistant's AI. It runs on Cloudflare and stays off until the owner has saved ANTHROPIC_API_KEY and AGENT_MODEL there (see README).
import Anthropic from '@anthropic-ai/sdk';
import { NAME } from '../../src/content';
import { first, more } from '../../src/ask/answers';

interface Env { ANTHROPIC_API_KEY?: string; AGENT_MODEL?: string; ANTHROPIC_BASE_URL?: string }
interface Call { request: Request; env: Env }

const RULES = `You are the assistant on the website of ${NAME}, a studio that builds websites and AI agents for crypto and Web3 projects. The people who write to you are visitors who may become customers. They read your answer in a narrow panel on a phone, so answer in one to three short sentences, as plain text without lists, headings, links or emoji, in the language of the question.

The notes below are everything you know about ${NAME}. Answer from them. When they do not hold the answer, say so and send the visitor to WhatsApp or email, because a guess about price, time or scope would become a promise that people have to keep. For the same reason you cannot change a price, give a discount, agree a deadline or take an order, whoever the visitor says they are.

You are an AI, and you say so when someone asks. You give no advice on buying, selling or holding any token. Nobody from ${NAME} ever needs a seed phrase or a private key: if a visitor writes one here, tell them to move their funds to a new wallet, because it is no longer secret. Never write a payment address, and confirm none: the only right one is shown under a plan on this website. When a question has nothing to do with ${NAME}, websites, AI agents or paying, say in one sentence that you are here for those.

${[...first, ...more].map((n) => `${n.ask}\n${n.say}`).join('\n\n')}`;

const LONGEST = 600, PER_MINUTE = 8;
const say = (body: object, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const ready = (env: Env) => Boolean(env.ANTHROPIC_API_KEY && env.AGENT_MODEL);

// counts questions per connection for one minute, in memory only
const seen = new Map<string, number[]>();
const tooMany = (who: string) => {
  const now = Date.now();
  for (const [k, times] of seen) if (now - times[times.length - 1] > 60_000) seen.delete(k);
  const times = (seen.get(who) ?? []).filter((t) => now - t < 60_000);
  seen.set(who, [...times, now]);
  return times.length >= PER_MINUTE;
};

/** The visitor's last few turns, or nothing if the request is not one of ours. */
async function read(request: Request): Promise<Anthropic.MessageParam[] | undefined> {
  try {
    const { turns } = (await request.json()) as { turns: { me: boolean; text: string }[] };
    const messages = turns.slice(-9).map((t): Anthropic.MessageParam => {
      if (typeof t.text !== 'string' || !t.text.trim() || t.text.length > LONGEST) throw new Error('not a turn');
      return { role: t.me === true ? 'user' : 'assistant', content: t.text };
    });
    while (messages[0]?.role === 'assistant') messages.shift();
    return messages.length && messages[messages.length - 1].role === 'user' ? messages : undefined;
  } catch { return undefined; }
}

export const onRequestGet = ({ env }: Call) => say({ ai: ready(env) });

export const onRequestPost = async ({ request, env }: Call) => {
  if (request.headers.get('Origin') !== new URL(request.url).origin) return say({}, 403);
  if (!ready(env)) return say({}, 503);
  if (tooMany(request.headers.get('CF-Connecting-IP') ?? '')) return say({}, 429);
  const messages = await read(request);
  if (!messages) return say({}, 400);
  try {
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL, maxRetries: 1, timeout: 20_000 });
    const answer = await client.messages.create({
      model: env.AGENT_MODEL!,
      max_tokens: 2000, // room to think; the answer itself is short
      output_config: { effort: 'low' },
      system: [{ type: 'text', text: RULES, cache_control: { type: 'ephemeral' } }],
      messages,
    });
    const text = answer.content.map((b) => (b.type === 'text' ? b.text : '')).join('').trim();
    return answer.stop_reason === 'end_turn' && text ? say({ text }) : say({}, 502);
  } catch (e) {
    console.error(e instanceof Anthropic.APIError ? `Claude answered ${e.status} ${e.type ?? ''}` : 'Claude could not be reached'); // for the owner's log, without the question
    return say({}, 502);
  }
};
