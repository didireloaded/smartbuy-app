/** Reading a photo inside the app works in the browser version. A phone build needs its own text reader, so there the text is pasted. */
export const canRead = false;
export const pickSlip = async (): Promise<boolean> => false;
export const takeSlip = (): Blob | null => null;
export type Stage = 'ready' | 'reading';
export const readPhoto = async (_: Blob, __: (stage: Stage, part: number) => void, ___: AbortSignal, ____: (text: string) => number): Promise<string> => '';
export const warmUp = () => {};
