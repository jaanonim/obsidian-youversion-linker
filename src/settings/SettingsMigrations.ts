import { DEFAULT_SETTINGS, type ObsidianYouversionLinkerSettings } from './SettingsData';

export function migrateSettings(
  settings: Partial<ObsidianYouversionLinkerSettings>,
  version: number,
): ObsidianYouversionLinkerSettings {
  if (!settings) settings = {};
  if (version < 1) settings = migrateToVersion1(settings);
  if (version < 2) settings = migrateToVersion2(settings);

  return {
    ...DEFAULT_SETTINGS,
    ...settings,
  };
}

// Initial migration
function migrateToVersion1(
  settings: Partial<ObsidianYouversionLinkerSettings>,
): Partial<ObsidianYouversionLinkerSettings> {
  settings.version = 1;

  return settings;
}

// Added:
// showTranslationInQuote: boolean;
// quoteType: QuoteType;
function migrateToVersion2(
  settings: Partial<ObsidianYouversionLinkerSettings>,
): Partial<ObsidianYouversionLinkerSettings> {
  settings.version = 2;

  return settings;
}
