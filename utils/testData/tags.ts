/** Playwright test tags: filter runs with `--grep`, e.g. `npx playwright test --grep @smoke`. */
export const TAG = {
  type: {
    smoke: '@smoke',
    regression: '@regression',
  },
  area: {
    search: '@search',
    language: '@language',
    currency: '@currency',
    accommodation: '@accommodation',
    signIn: '@signin',
  },
  owner: {
    annaSydoruk: '@anna.sydoruk',
    serhiiHoncharuk: '@serhii.honcharuk',
    dmytroAtchalko: '@dmytro.atchalko',
    olehBabenko: '@oleh.babenko',
    marynaAzhazh: '@maryna.azhazh',
  },
} as const;
