interface CardConstructor {
  getConfigElement?: () => Promise<HTMLElement>;
}

interface CardHelpers {
  createCardElement: (config: { type: string }) => {
    constructor: CardConstructor;
  };
}

declare global {
  interface Window {
    loadCardHelpers?: () => Promise<CardHelpers>;
  }
}

/**
 * Home Assistant loads `ha-form`, `ha-expansion-panel` and the selectors on
 * demand. Loading the heading card's editor pulls them in when the dashboard
 * editor opens before anything else has.
 */
export const loadForm = async (): Promise<void> => {
  if (
    customElements.get("ha-form") &&
    customElements.get("ha-expansion-panel")
  ) {
    return;
  }

  const helpers = await window.loadCardHelpers?.();

  const headingCard = helpers?.createCardElement({
    type: "heading",
  }).constructor;

  await headingCard?.getConfigElement?.();
};
