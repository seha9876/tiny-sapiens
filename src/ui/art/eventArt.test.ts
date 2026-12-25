import { expect, it } from 'vitest';
import { EVENTS } from '../../data/events';
import { EVENT_ART } from './eventArt';
import { registry } from './registry';

it('選択式のできごとには、どれも絵がある', () => {
  const ids = EVENTS.filter((e) => e.choices).map((e) => e.id);
  expect(ids.filter((id) => !EVENT_ART[id])).toEqual([]);
  expect(Object.keys(EVENT_ART).filter((id) => !ids.includes(id))).toEqual([]);
});

it('知らない絵はなく、主役・相手の部族のいるできごとにだけ、その人が出る', () => {
  for (const [id, art] of Object.entries(EVENT_ART)) {
    const text = JSON.stringify(EVENTS.find((e) => e.id === id));
    for (const p of art.props) {
      if (p === 'tribe') expect(text, id).toContain('tribe');
      else if (p === 'hero' || p === 'partner') expect(text, id).toContain(`{${p}}`);
      else expect(registry[p], `${id} ${p}`).toBeDefined();
    }
  }
});
