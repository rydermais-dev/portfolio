import { defineRailway, fn, preserve, project } from 'railway/iac';

// This partial owns only the editorial scheduler.
export const partial = 'editorial-automation';
export default defineRailway(() => {
  const tick = fn('editorial-tick', {
    codeFile: '../ops/railway/editorial-tick.ts',
    deploy: { cronSchedule: '0 * * * *' },
    env: {
      EDITORIAL_TICK_URL: 'http://api.railway.internal:8080/internal/editorial/tick',
      EDITORIAL_TICK_SECRET: preserve(),
    },
  });
  return project('Portfolio RyderMais', { resources: [tick] });
});
