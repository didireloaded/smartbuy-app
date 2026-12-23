const SIDE = 320;
/** The browser's own chooser: photo library, camera or files. */
export const canPick = true;
/** A small square copy of the middle of the picture. The original never leaves the phone and isn't kept. Null when nothing was chosen. */
export const pickPhoto = () => new Promise<string | null>((done, fail) => {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = 'image/*';
  input.addEventListener('cancel', () => done(null));
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    if (!file) { done(null); return; }
    const url = URL.createObjectURL(file), img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); fail(new Error('unreadable')); };
    img.onload = () => {
      const c = document.createElement('canvas'), side = Math.min(img.naturalWidth, img.naturalHeight), pen = c.getContext('2d');
      c.width = c.height = SIDE;
      // A little above the middle, where a face usually is.
      pen?.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) * 0.35, side, side, 0, 0, SIDE, SIDE);
      URL.revokeObjectURL(url);
      if (pen && side) done(c.toDataURL('image/jpeg', 0.82)); else fail(new Error('unreadable'));
    };
    img.src = url;
  });
  input.click();
});
