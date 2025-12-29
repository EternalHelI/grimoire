import type { EditorThemeClasses } from 'lexical';

export const lexicalTheme: EditorThemeClasses = {
  paragraph: 'GrimoireTheme__paragraph',
  quote: 'GrimoireTheme__quote',
  heading: {
    h1: 'GrimoireTheme__h1',
    h2: 'GrimoireTheme__h2'
  },
  list: {
    nested: {
      listitem: 'GrimoireTheme__nestedListItem'
    },
    ol: 'GrimoireTheme__ol',
    ul: 'GrimoireTheme__ul',
    listitem: 'GrimoireTheme__listItem'
  },
  text: {
    bold: 'GrimoireTheme__textBold',
    italic: 'GrimoireTheme__textItalic',
    underline: 'GrimoireTheme__textUnderline',
    strikethrough: 'GrimoireTheme__textStrikethrough',
    code: 'GrimoireTheme__inlineCode'
  },
  link: 'GrimoireTheme__link',
  code: 'GrimoireTheme__codeBlock',
  codeHighlight: {
    atrule: 'GrimoireTheme__token',
    attr: 'GrimoireTheme__token',
    boolean: 'GrimoireTheme__token',
    builtin: 'GrimoireTheme__token',
    cdata: 'GrimoireTheme__token',
    char: 'GrimoireTheme__token',
    class: 'GrimoireTheme__token',
    comment: 'GrimoireTheme__tokenMuted',
    constant: 'GrimoireTheme__token',
    deleted: 'GrimoireTheme__token',
    doctype: 'GrimoireTheme__tokenMuted',
    entity: 'GrimoireTheme__token',
    function: 'GrimoireTheme__token',
    important: 'GrimoireTheme__token',
    inserted: 'GrimoireTheme__token',
    keyword: 'GrimoireTheme__token',
    namespace: 'GrimoireTheme__token',
    number: 'GrimoireTheme__token',
    operator: 'GrimoireTheme__token',
    prolog: 'GrimoireTheme__tokenMuted',
    property: 'GrimoireTheme__token',
    punctuation: 'GrimoireTheme__tokenMuted',
    regex: 'GrimoireTheme__token',
    selector: 'GrimoireTheme__token',
    string: 'GrimoireTheme__token',
    symbol: 'GrimoireTheme__token',
    tag: 'GrimoireTheme__token',
    unchanged: 'GrimoireTheme__token',
    variable: 'GrimoireTheme__token'
  }
};
