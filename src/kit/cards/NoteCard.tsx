import { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import { F, Theme, useStyles, useTheme, noOutline } from '../theme/tokens';
import { CardDone, CardFacts, CardShell, OnCardAction } from './CardShell';

export type NoteData = CardDone & { title: string; body: string; tags?: string[]; /** "Notes", "Journal". */ folder?: string };

/** A note drafted from the chat, editable in place. Reports onAction('save', { title, body }). */
export function NoteCard({ data, onAction }: { data: NoteData; onAction?: OnCardAction }) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const [body, setBody] = useState(data.body);
  const [editing, setEditing] = useState(false);
  return (
    <CardShell icon="note" eyebrow={(data.folder ?? 'Note').toUpperCase()} title={data.title} done={data.done}
      action={onAction ? { label: `Save to ${data.folder ?? 'notes'}`, onPress: () => onAction('save', { title: data.title, body }) } : undefined}
      secondary={editing ? { label: 'Done', onPress: () => setEditing(false) } : { label: 'Edit', icon: 'edit', onPress: () => setEditing(true) }}>
      {editing
        ? <TextInput value={body} onChangeText={setBody} multiline autoFocus style={[styles.body, styles.input]} selectionColor={c.cool} />
        : <Text style={styles.body}>{body}</Text>}
      {data.tags?.length ? <CardFacts items={data.tags.map((t) => `#${t}`)} /> : null}
    </CardShell>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  body: { fontFamily: F.r, fontSize: 15, lineHeight: 22, color: c.ink, marginBottom: 10 },
  input: { ...noOutline, padding: 10, borderRadius: 12, backgroundColor: c.field, borderWidth: 1, borderColor: c.coolLine, minHeight: 100, textAlignVertical: 'top' },
});
