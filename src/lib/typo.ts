// French typography: a non-breaking space before ? ! : ; » and after «, so a punctuation mark never
// starts a line on its own. Applied by the components that render running copy.
export function fr(text: string): string {
  return text.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
}
