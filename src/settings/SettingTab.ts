import ObsidianYouversionLinker from '../main';
import {
  App,
  PluginSettingTab,
  type SettingDefinitionGroup,
  type SettingDefinitionItem,
  type SettingDefinitionList,
} from 'obsidian';
import { booksNames, type LanguageName } from '../books/BooksLists';
import { generateBooksList, hasDeuterocanonicalBooks } from '../books/Books';
import { versions } from '../books/Versions';

export default class SettingTab extends PluginSettingTab {
  plugin: ObsidianYouversionLinker;

  constructor(app: App, plugin: ObsidianYouversionLinker) {
    super(app, plugin);
    this.plugin = plugin;
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    return [
      this.booksListSettings(),
      this.triggersSettings(),
      this.booksLanguagesSettings(),
      this.previewSettings(),
      this.quoteSettings(),
    ];
  }

  booksListSettings(): SettingDefinitionList {
    const sortedLanguages = Object.entries(versions).sort((a, b) => {
      if (a[1].name > b[1].name) return 1;
      if (a[1].name < b[1].name) return -1;
      return 0;
    });

    return {
      type: 'list',
      heading: 'Bible versions',
      emptyState: 'No bible versions selected.',
      addItem: {
        name: 'Add bible version',
        action: () => {
          if (sortedLanguages.length < 1) return;
          this.plugin.settings.bibleVersions.push({
            id: '1',
            language: 'eng',
          });
          void this.plugin.saveSettings().then(() => this.update());
        },
      },
      onReorder: (oldIndex, newIndex) => {
        const [moved] = this.plugin.settings.bibleVersions.splice(oldIndex, 1);
        if (moved) this.plugin.settings.bibleVersions.splice(newIndex, 0, moved);
        void this.plugin.saveSettings();
      },
      onDelete: (index) => {
        this.plugin.settings.bibleVersions.splice(index, 1);
        void this.plugin.saveSettings().then(() => this.update());
      },
      items: this.plugin.settings.bibleVersions.map((version) => ({
        name: 'Bible version',
        searchable: false,
        render: (setting) => {
          setting.infoEl.remove();
          setting.addDropdown((dropdown) => {
            sortedLanguages.forEach(([lang, langData]) => {
              dropdown.addOption(lang, langData.name);
            });
            dropdown.setValue(version.language);
            dropdown.onChange(async (value) => {
              version.language = value;
              version.id = String(versions[value]?.data[0]?.id ?? value);
              await this.plugin.saveSettings();
              this.update();
            });
            dropdown.selectEl.addClass('version-settings-dropdown');
          });
          setting.addDropdown((dropdown) => {
            versions[version.language]?.data.forEach((entry) => {
              dropdown.addOption(`${entry.id}`, `${entry.abbreviation} - ${entry.name}`);
            });
            dropdown.setValue(version.id);
            dropdown.onChange(async (value) => {
              version.id = value;
              await this.plugin.saveSettings();
            });
            dropdown.selectEl.addClass('version-settings-dropdown');
          });
        },
      })),
    };
  }

  triggersSettings(): SettingDefinitionGroup {
    return {
      type: 'group',
      heading: 'Triggers',
      items: [
        {
          name: 'Link trigger',
          desc: 'Trigger for autocomplete for linking verse in edit mode. Supports regex.',
          control: { type: 'text', key: 'linkTrigger' },
        },
        {
          name: 'Quote trigger',
          desc: 'Trigger for autocomplete for quoting verse in edit mode. Supports regex.',
          control: { type: 'text', key: 'embedTrigger' },
        },
        {
          name: 'Footnote trigger',
          desc: "Trigger for autocomplete for inserting verse in footnote edit mode. Supports regex. NOTE: `^` is a part of insertion make sure that it's not before `[` so it want trigger in loop.",
          control: { type: 'text', key: 'footnoteTrigger' },
        },
      ],
    };
  }

  booksLanguagesSettings(): SettingDefinitionList {
    const notSelectedLanguages = (Object.keys(booksNames) as LanguageName[])
      .sort()
      .filter((ele) => !this.plugin.settings.selectedBooksLanguages.contains(ele));

    return {
      type: 'list',
      heading: 'Languages of books names and abbreviations',
      emptyState: 'No languages selected.',
      addItem: {
        name: 'Add language of books names',
        action: () => {
          if (notSelectedLanguages.length < 1) return;
          this.plugin.settings.selectedBooksLanguages.push(notSelectedLanguages[0]!);
          void this.onSelectedBooksLanguagesUpdate();
        },
      },
      onDelete: (index) => {
        this.plugin.settings.selectedBooksLanguages.splice(index, 1);
        void this.onSelectedBooksLanguagesUpdate();
      },
      items: this.plugin.settings.selectedBooksLanguages.map((lang, index) => ({
        name: lang,
        searchable: false,
        render: (setting) => {
          setting.infoEl.remove();
          setting.addDropdown((dropdown) => {
            [...notSelectedLanguages, lang].sort().forEach((name) => {
              dropdown.addOption(
                `${name}`,
                `${name} ${hasDeuterocanonicalBooks(name) ? '(deuterocanonical support)' : ''}`,
              );
            });
            dropdown.setValue(lang);
            dropdown.onChange(async (value) => {
              this.plugin.settings.selectedBooksLanguages[index] = value as LanguageName;
              await this.onSelectedBooksLanguagesUpdate();
            });
            dropdown.selectEl.addClass('book-settings-dropdown');
          });
        },
      })),
    };
  }

  previewSettings(): SettingDefinitionGroup {
    return {
      type: 'group',
      heading: 'Link preview',
      items: [
        {
          name: 'Link preview in read view',
          desc: 'Enable or disable verse preview shown when hovered over link in read view. Disclaimer: Will take effect after restart.',
          control: { type: 'toggle', key: 'linkPreviewRead' },
        },
        {
          name: 'Link preview in edit view (experimental)',
          desc: 'Enable or disable verse preview shown when hovered over link in edit view. Disclaimer: Will take effect after restart.',
          control: { type: 'toggle', key: 'linkPreviewLive' },
        },
      ],
    };
  }

  quoteSettings(): SettingDefinitionGroup {
    return {
      type: 'group',
      heading: 'Quote',
      items: [
        {
          name: 'Callout name',
          desc: "When quoting verse, the name of the callout block. Can be set to any build in callout names (eg: 'Quote', 'info'), by default is set to custom callout 'bible'.",
          control: { type: 'text', key: 'calloutName' },
        },
        {
          name: 'Show verse translation',
          desc: 'Show or hide the verse translation/version in the verse reference',
          control: { type: 'toggle', key: 'showTranslation' },
        },
        {
          name: 'Quote type',
          desc: 'How quoted verses are rendered: as a plain quote or as a callout, and whether the callout is collapsible.',
          control: {
            type: 'dropdown',
            key: 'quoteType',
            options: {
              plain: 'Plain quote, no callout',
              callout: 'Callout, not collapsible',
              'callout-collapsible-open': 'Callout, collapsible, open by default',
              'callout-collapsible-closed': 'Callout, collapsible, closed by default',
            },
          },
        },
      ],
    };
  }

  async onSelectedBooksLanguagesUpdate() {
    await this.plugin.saveSettings();
    generateBooksList(this.plugin.settings);
    this.update();
  }
}
