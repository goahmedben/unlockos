import { Image, Linking, StyleSheet, Text, View } from 'react-native';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import type { SourceRef } from '../inputs/chat';
import { Sheet } from '../overlays/Sheet';
import { Button } from '../controls/Button';
import { initialOf, siteOf } from './sourceInfo';

type Props = {
  /** The source behind citation [n], or null to close. */
  source: SourceRef | null;
  /** Its number, as shown in the answer. */
  n?: number;
  onClose: () => void;
  /** Opens the link (default: the system browser). */
  onOpen?: (url: string) => void;
};

/** What a citation points to: the site, the title, and the lines the answer used. */
export function CitationSheet({ source, n, onClose, onOpen }: Props) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const url = source?.url;
  return (
    <Sheet open={!!source} onClose={onClose}>
      {source && (
        <View style={{ gap: 14, paddingTop: 4 }}>
          <View style={styles.top}>
            <View style={styles.fav}>
              {source.image ? <Image source={{ uri: source.image }} style={styles.favImg} /> : <Text style={styles.letter}>{initialOf(source)}</Text>}
            </View>
            <Text style={styles.site} numberOfLines={1}>{siteOf(source)}</Text>
            {n != null && <View style={styles.n}><Text style={styles.nText}>{n}</Text></View>}
          </View>
          <Text style={styles.title}>{source.title}</Text>
          {source.snippet ? (
            <View style={styles.quote}>
              <Text style={styles.snippet}>{source.snippet}</Text>
            </View>
          ) : null}
          {url && <Button label="Open source" icon="external" variant="secondary" onPress={() => (onOpen ? onOpen(url) : Linking.openURL(url))} />}
          <Text style={[styles.note, { color: c.ink3 }]}>Answers can misread a source. Check the original for anything important.</Text>
        </View>
      )}
    </Sheet>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  fav: { width: 26, height: 26, borderRadius: 8, backgroundColor: c.surface2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  favImg: { width: 26, height: 26 },
  letter: { fontFamily: F.s, fontSize: 12, color: c.ink2 },
  site: { flex: 1, fontFamily: F.m, fontSize: 13.5, color: c.ink2 },
  n: { height: 20, minWidth: 20, paddingHorizontal: 5, borderRadius: 10, backgroundColor: c.warmTint, alignItems: 'center', justifyContent: 'center' },
  nText: { fontFamily: F.s, fontSize: 11.5, color: c.warm2 },
  title: { fontFamily: F.s, fontSize: 18, lineHeight: 24, color: c.ink, letterSpacing: -0.2 },
  quote: { borderLeftWidth: 2, borderLeftColor: c.warm, paddingLeft: 12, paddingVertical: 2 },
  snippet: { fontFamily: F.r, fontSize: 15, lineHeight: 23, color: c.ink2 },
  note: { fontFamily: F.r, fontSize: 12.5, lineHeight: 17 },
});
