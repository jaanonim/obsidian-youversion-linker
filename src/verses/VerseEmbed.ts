import LinkPreviewManager from '../preview/LinkPreview';
import { BibleVersion, QuoteType } from '../settings/SettingsData';
import { escapeMarkdown } from '../utils/Markdown';
import Verse, { VerseElement } from './Verse';

export default class VerseEmbed extends Verse {
  constructor(
    version: BibleVersion,
    bookUrl: string,
    book: string,
    chapter: number,
    verses: Array<VerseElement>,
    private insertNewLine: boolean,
    private calloutName: string,
    private showTranslation: boolean,
    private quoteType: QuoteType,
  ) {
    super(version, bookUrl, book, chapter, verses);
  }

  async toReplace(): Promise<string> {
    const content = await LinkPreviewManager.processUrl(this.getUrl());
    const p = this.insertNewLine ? '\n' : '';
    if (content.err) {
      return `${p}>[!Error] Cannot get content of ${this.toSimpleText()}.\n`;
    } else {
      let calloutPrefix: string;
      switch (this.quoteType) {
        case 'plain':
          calloutPrefix = this.calloutName;
          break;
        case 'callout':
          calloutPrefix = `[!${this.calloutName}]`;
          break;
        case 'callout-collapsible-open':
          calloutPrefix = `[!${this.calloutName}]+`;
          break;
        case 'callout-collapsible-closed':
          calloutPrefix = `[!${this.calloutName}]-`;
          break;
      }

      const versionText = this.showTranslation ? ` ${content.info.version}` : '';

      // prettier-ignore
      return `${p}>${calloutPrefix} [${this.toSimpleText()}${versionText}](${this.getUrl()})\n>${escapeMarkdown(content.verses).replace(/\n/g,'\n>')}\n`;
    }
  }
}
