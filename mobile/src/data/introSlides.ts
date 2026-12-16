import type { SlideVariant } from "../components/onboarding/SlideArt";

export type IntroSlide = { variant: SlideVariant; title: string; body: string };

/** The three onboarding slides, kept apart from the pager so copy is easy to edit. */
export const INTRO_SLIDES: IntroSlide[] = [
  {
    variant: "overview",
    title: "Everything in one place",
    body: "Balance, income and spending on a single screen, kept up to date as you go.",
  },
  {
    variant: "budgets",
    title: "Budgets that keep you honest",
    body: "Set a limit per category and see exactly how much is left before you spend it.",
  },
  {
    variant: "assistant",
    title: "Ask Nemo anything",
    body: "Plain-English answers about your money. Nemo never invents a figure of its own.",
  },
];
