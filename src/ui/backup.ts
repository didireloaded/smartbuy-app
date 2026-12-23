/** Saving a copy to a file works in the browser version. A phone build needs its own file chooser. */
export const canCopy = false;
export const saveCopy = (_: string) => {};
export const openCopy = async (): Promise<string | null> => null;
