// Local-only summary projection, 2026-12-01. Keeps counters, dates and model names.
export const inject = ['sessionProjections'];
const count = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
const schema = { parse(value) {
  if (!value || !Number.isSafeInteger(value.skip) || !Array.isArray(value.rows) ||
    !value.rows.every(r => Array.isArray(r) && r.length === 7 && typeof r[0] === 'string' &&
      typeof r[1] === 'string' && r.slice(2).every(n => Number.isSafeInteger(n) && n >= 0))) throw Error('Invalid Studio statistics');
  return value;
} };
export function fold(state, event) {
  const user = event.type === 'user/message';
  if ((!user && event.type !== 'assistant/message') || event.seq < state.skip) return state;
  const date = new Date(event.time);
  if (!Number.isFinite(date.getTime())) return state;
  const day = [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
  const data = event.data, model = user ? '' : data.message?.source?.model || '未标记模型';
  const usage = user ? null : data.usage;
  const read = count(usage?.cacheReadTokens), input = read + count(usage?.inputTokens) + count(usage?.cacheWriteTokens);
  const tokens = count(usage?.totalTokens) || input + count(usage?.outputTokens);
  const rows = state.rows.slice();
  const index = rows.findIndex(row => row[0] === day && row[1] === model);
  const row = index < 0 ? [day,model,0,0,0,0,0] : rows[index].slice();
  row[2]++; row[3] += tokens; row[4] += input; row[5] += read; row[6] += usage ? 1 : 0;
  rows[index < 0 ? rows.length : index] = row;
  return { skip: state.skip, rows };
}
export async function apply(ctx) {
  await ctx.sessionProjections.register({ key: 'prismStudioDaily', stateVersion: 1, stateSchema: schema,
    init: (_header, inherited) => ({ skip: Number(inherited) || 0, rows: [] }), apply: fold,
    wire: { viewSchema: schema, view: state => state, summary: false } });
}
