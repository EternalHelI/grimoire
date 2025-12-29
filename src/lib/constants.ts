export const STORAGE_KEYS = {
  editorState: 'grimoire:editorState:v1',
  editorMeta: 'grimoire:editorState:v1:meta',
  docName: 'grimoire:docName:v1',
  theme: 'grimoire:theme:v1',
  fontFamily: 'grimoire:fontFamily:v1',
  fontSize: 'grimoire:fontSize:v1'
} as const;

export const DEFAULTS = {
  docName: 'Untitled',
  theme: 'dark' as const,
  fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial',
  fontSize: 16
} as const;
