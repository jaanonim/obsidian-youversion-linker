import type { LanguageName } from '../books/BooksLists';

const CONFIG_VERSION = 2;

export interface BibleVersion {
  id: string;
  language: string;
}

export type QuoteType =
  'plain' | 'callout' | 'callout-collapsible-open' | 'callout-collapsible-closed';

export interface ObsidianYouversionLinkerSettings {
  version: number;

  bibleVersions: BibleVersion[];
  linkPreviewRead: boolean;
  linkPreviewLive: boolean;
  linkTrigger: string;
  embedTrigger: string;
  footnoteTrigger: string;
  selectedBooksLanguages: LanguageName[];
  calloutName: string;
  showTranslationInQuote: boolean;
  quoteType: QuoteType;
}

export const DEFAULT_SETTINGS: ObsidianYouversionLinkerSettings = {
  version: CONFIG_VERSION,

  bibleVersions: [
    {
      id: '1',
      language: 'eng',
    },
  ],
  linkPreviewRead: true,
  linkPreviewLive: true,
  linkTrigger: '@',
  embedTrigger: '>',
  footnoteTrigger: '\\^',
  selectedBooksLanguages: ['English'],
  calloutName: 'Bible',
  showTranslationInQuote: true,
  quoteType: 'callout',
};
