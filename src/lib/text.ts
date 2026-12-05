/** Removes the *italic* markers used in config headlines. */
export const stripMarkup = (text: string) => text.replace(/\*/g, '');
