const JAPANESE = /[\u3040-\u30ff\u4e00-\u9fff]/;

/** True when the text has kana or kanji, i.e. it was written for the Japanese page. */
export const hasJapanese = (text: string): boolean => JAPANESE.test(text);
