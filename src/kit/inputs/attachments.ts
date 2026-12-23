// Attachments: files and photos the user adds to a message.
import { getDocumentAsync } from 'expo-document-picker';

export type Attachment = {
  id: string;
  name: string;
  uri: string;
  kind: 'image' | 'file';
  mimeType?: string;
  /** Bytes. */
  size?: number;
};

let seq = 0;

/** Opens the system file picker (photos and files). Resolves [] when cancelled. */
export async function pickAttachments(opts: { multiple?: boolean; type?: string | string[] } = {}): Promise<Attachment[]> {
  const res = await getDocumentAsync({ multiple: opts.multiple ?? true, type: opts.type ?? '*/*', copyToCacheDirectory: true });
  if (res.canceled) return [];
  return res.assets.map((a) => ({
    id: `att${Date.now()}_${seq++}`,
    name: a.name,
    uri: a.uri,
    mimeType: a.mimeType,
    size: a.size,
    kind: a.mimeType?.startsWith('image/') ? 'image' : 'file',
  }));
}

/** "2.4 MB", "820 KB". */
export function formatSize(bytes?: number) {
  if (bytes == null) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
