import * as ImagePicker from 'expo-image-picker';
export const canPick = true;
// Kept small, because it is stored on the phone beside the account.
const MOST = 1_500_000;
/** The phone's own photo chooser, cropped to a square. It hands over only the picture that was chosen, so it needs no access to the rest. Null when nothing was chosen. */
export async function pickPhoto(): Promise<string | null> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.2, base64: true, exif: false });
  if (r.canceled) return null;
  const a = r.assets[0]; if (!a?.base64 || a.base64.length > MOST) throw new Error('unreadable');
  return `data:${a.mimeType ?? 'image/jpeg'};base64,${a.base64}`;
}
