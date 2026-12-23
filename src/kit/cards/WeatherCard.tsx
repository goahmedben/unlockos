import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { F, Theme, useStyles, useTheme } from '../theme/tokens';
import { Icon, IconName } from '../icons/Icon';
import { CardDone, CardShell } from './CardShell';

export type Sky = 'sun' | 'cloud' | 'rain' | 'wind' | 'moon';
export type WeatherData = CardDone & {
  place: string;
  temp: number;
  sky: Sky;
  /** "Clear", "Light rain". */
  summary: string;
  high: number;
  low: number;
  /** Rain chance, 0–100. */
  rain?: number;
  hours?: { time: string; temp: number; sky: Sky }[];
  /** One line of advice: "Take a jacket after 6". */
  note?: string;
  unit?: 'C' | 'F';
};

/** Now, today's range and the next hours. */
export function WeatherCard({ data }: { data: WeatherData }) {
  const { c } = useTheme();
  const styles = useStyles(makeStyles);
  const u = `°`;
  return (
    <CardShell icon={data.sky as IconName} glow={data.sky === 'sun' ? 'speaking' : 'idle'} eyebrow="WEATHER" title={data.place} sub={data.summary}
      right={<Text style={styles.temp}>{Math.round(data.temp)}{u}</Text>}>
      <View style={styles.range}>
        <Text style={styles.rangeText}>H {Math.round(data.high)}{u}  ·  L {Math.round(data.low)}{u}</Text>
        {data.rain != null && <Text style={styles.rangeText}>Rain {data.rain}%</Text>}
      </View>
      {data.hours?.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hours}>
          {data.hours.map((h, i) => (
            <View key={i} style={styles.hour}>
              <Text style={styles.hourTime}>{h.time}</Text>
              <Icon name={h.sky as IconName} size={18} color={c.ink2} />
              <Text style={styles.hourTemp}>{Math.round(h.temp)}{u}</Text>
            </View>
          ))}
        </ScrollView>
      ) : null}
      {data.note ? <Text style={styles.note}>{data.note}</Text> : null}
    </CardShell>
  );
}

const makeStyles = ({ c }: Theme) => StyleSheet.create({
  temp: { fontFamily: F.s, fontSize: 30, lineHeight: 34, letterSpacing: -1, color: c.ink },
  range: { flexDirection: 'row', justifyContent: 'space-between' },
  rangeText: { fontFamily: F.m, fontSize: 13, color: c.ink3 },
  hours: { gap: 6, marginTop: 12 },
  hour: { width: 52, paddingVertical: 10, borderRadius: 12, backgroundColor: c.surface, alignItems: 'center', gap: 6 },
  hourTime: { fontFamily: F.m, fontSize: 11.5, color: c.ink3 },
  hourTemp: { fontFamily: F.s, fontSize: 13.5, color: c.ink },
  note: { fontFamily: F.r, fontSize: 13.5, lineHeight: 19, color: c.ink2, marginTop: 12 },
});
