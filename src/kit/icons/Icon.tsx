import Svg, { Path, Rect, Circle } from 'react-native-svg';

export type IconName =
  | 'menu' | 'compose' | 'chevronDown' | 'chevronRight' | 'plus' | 'globe' | 'mic'
  | 'arrowUp' | 'arrowDown' | 'arrowRight' | 'stop' | 'copy' | 'check' | 'thumbUp' | 'thumbDown' | 'retry'
  | 'close' | 'micOff' | 'keyboard' | 'captions' | 'download' | 'share' | 'sparkles' | 'expand' | 'sun' | 'moon'
  | 'file' | 'image' | 'search' | 'mail' | 'tool' | 'calendar' | 'users' | 'pin' | 'clock' | 'chat'
  | 'lock' | 'trash' | 'logout' | 'help' | 'heart' | 'wifiOff' | 'alert' | 'user' | 'volume' | 'shield' | 'chevronLeft' | 'bolt' | 'eye' | 'vibrate'
  | 'play' | 'pause' | 'reply' | 'edit' | 'link' | 'at' | 'slash' | 'camera' | 'sliders' | 'star' | 'cloud' | 'rain' | 'plane' | 'bed' | 'car' | 'box' | 'phone' | 'list' | 'utensils' | 'dumbbell' | 'flame' | 'receipt' | 'cart' | 'chart' | 'book' | 'translate' | 'music' | 'film' | 'news' | 'note' | 'pill' | 'steps' | 'timer' | 'minus' | 'external' | 'bookmark' | 'flag' | 'code' | 'table' | 'wrap' | 'quote' | 'wind' | 'drop' | 'bag' | 'gift' | 'grad' | 'moonZ' | 'filter' | 'hash' | 'more'
  | 'bluetooth' | 'brush' | 'undo' | 'layers' | 'gauge' | 'wave' | 'zoom' | 'fingerprint' | 'bell' | 'eyeOff';

type Props = { name: IconName; size?: number; color?: string; stroke?: number };

export function Icon({ name, size = 20, color = '#0D0D0D', stroke = 1.8 }: Props) {
  const p = { stroke: color, strokeWidth: stroke, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'menu' && <Path d="M4 9h16M4 15h10" {...p} />}
      {name === 'compose' && (<><Path d="M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" {...p} /><Path d="M17.6 3.6a2 2 0 0 1 2.8 2.8L12 14.8l-3.6.8.8-3.6z" {...p} /></>)}
      {name === 'chevronDown' && <Path d="M7 10l5 5 5-5" {...p} />}
      {name === 'chevronRight' && <Path d="M10 7l5 5-5 5" {...p} />}
      {name === 'plus' && <Path d="M12 5v14M5 12h14" {...p} />}
      {name === 'globe' && (<><Circle cx="12" cy="12" r="8.5" {...p} /><Path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.3 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.3-3.5-8.5s1.1-6.1 3.5-8.5z" {...p} /></>)}
      {name === 'mic' && (<><Rect x="9" y="3" width="6" height="11" rx="3" {...p} /><Path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" {...p} /></>)}
      {name === 'arrowUp' && <Path d="M12 19V5M6 11l6-6 6 6" {...p} />}
      {name === 'arrowDown' && <Path d="M12 5v14M6 13l6 6 6-6" {...p} />}
      {name === 'arrowRight' && <Path d="M5 12h14M13 6l6 6-6 6" {...p} />}
      {name === 'stop' && <Rect x="7" y="7" width="10" height="10" rx="2" fill={color} />}
      {name === 'copy' && (<><Rect x="9" y="9" width="11" height="11" rx="2.5" {...p} /><Path d="M15 5.5V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h.5" {...p} /></>)}
      {name === 'check' && <Path d="M5 12.5l4.5 4.5L19 7.5" {...p} />}
      {name === 'thumbUp' && <Path d="M7.5 10.5V20H5a1 1 0 0 1-1-1v-7.5a1 1 0 0 1 1-1zM7.5 10.5L11 3.8a1.9 1.9 0 0 1 3.4 1.4L13.6 9h5a2 2 0 0 1 2 2.4l-1.4 7A2 2 0 0 1 17.2 20H7.5" {...p} />}
      {name === 'thumbDown' && <Path d="M16.5 13.5V4H19a1 1 0 0 1 1 1v7.5a1 1 0 0 1-1 1zM16.5 13.5L13 20.2a1.9 1.9 0 0 1-3.4-1.4l.8-3.8h-5a2 2 0 0 1-2-2.4l1.4-7A2 2 0 0 1 6.8 4h9.7" {...p} />}
      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...p} />}
      {name === 'micOff' && (<><Path d="M15 10.5V6a3 3 0 0 0-5.6-1.5M9 9v2a3 3 0 0 0 4.6 2.5M5.5 11a6.5 6.5 0 0 0 10.4 5.2M18.5 11a6.4 6.4 0 0 1-.6 2.7M12 17.5V21M4 4l16 16" {...p} /></>)}
      {name === 'keyboard' && (<><Rect x="3" y="6" width="18" height="12" rx="3" {...p} /><Path d="M7 10h.01M11 10h.01M15 10h.01M17 10h.01M7 14h10" {...p} /></>)}
      {name === 'captions' && (<><Rect x="3" y="5" width="18" height="14" rx="3" {...p} /><Path d="M10.5 10.2a2 2 0 1 0 0 3.6M16.5 10.2a2 2 0 1 0 0 3.6" {...p} /></>)}
      {name === 'download' && <Path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14" {...p} />}
      {name === 'share' && <Path d="M12 15V4M8 7.5l4-4 4 4M7 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1" {...p} />}
      {name === 'sparkles' && <Path d="M10 4l1.6 4.4L16 10l-4.4 1.6L10 16l-1.6-4.4L4 10l4.4-1.6zM17.5 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" {...p} />}
      {name === 'expand' && <Path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" {...p} />}
      {name === 'sun' && (<><Circle cx="12" cy="12" r="4" {...p} /><Path d="M12 2.8v1.9M12 19.3v1.9M2.8 12h1.9M19.3 12h1.9M5.5 5.5l1.35 1.35M17.15 17.15l1.35 1.35M5.5 18.5l1.35-1.35M17.15 6.85l1.35-1.35" {...p} /></>)}
      {name === 'moon' && <Path d="M20 14.2A8 8 0 1 1 9.8 4a6.4 6.4 0 0 0 10.2 10.2z" {...p} />}
      {name === 'file' && (<><Path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" {...p} /><Path d="M14 3v5h5M9 13h6M9 17h4" {...p} /></>)}
      {name === 'image' && (<><Rect x="3.5" y="4.5" width="17" height="15" rx="3" {...p} /><Circle cx="9" cy="10" r="1.6" {...p} /><Path d="M20.5 15.5l-4.8-4.8L6 19.5" {...p} /></>)}
      {name === 'search' && (<><Circle cx="11" cy="11" r="6.5" {...p} /><Path d="M20 20l-4.2-4.2" {...p} /></>)}
      {name === 'mail' && (<><Rect x="3" y="5" width="18" height="14" rx="3" {...p} /><Path d="M4 7.5l8 5.5 8-5.5" {...p} /></>)}
      {name === 'tool' && <Path d="M14.7 6.3a4 4 0 0 0-5.2 5.2L4 17v3h3l5.5-5.5a4 4 0 0 0 5.2-5.2l-2.6 2.6-2.6-.6-.6-2.6z" {...p} />}
      {name === 'calendar' && (<><Rect x="3.5" y="5" width="17" height="15" rx="3" {...p} /><Path d="M3.5 10h17M8 3v4M16 3v4" {...p} /></>)}
      {name === 'users' && (<><Circle cx="9" cy="8.5" r="3.5" {...p} /><Path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5a3.5 3.5 0 0 1 0 7M18 14.2a6.5 6.5 0 0 1 3.5 5.8" {...p} /></>)}
      {name === 'pin' && (<><Path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" {...p} /><Circle cx="12" cy="9.5" r="2.5" {...p} /></>)}
      {name === 'clock' && (<><Circle cx="12" cy="12" r="8.5" {...p} /><Path d="M12 7.5V12l3 2" {...p} /></>)}
      {name === 'chat' && <Path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.1A8 8 0 1 1 20 12z" {...p} />}
      {name === 'lock' && (<><Rect x="4.5" y="10.5" width="15" height="10" rx="2.5" {...p} /><Path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" {...p} /></>)}
      {name === 'trash' && <Path d="M4.5 7h15M9.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2M6.5 7l.8 11.5A2 2 0 0 0 9.3 20.5h5.4a2 2 0 0 0 2-1.9L17.5 7M10 11v5.5M14 11v5.5" {...p} />}
      {name === 'logout' && <Path d="M14 4.5H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h7M10.5 12h9.5M16.5 8.5 20 12l-3.5 3.5" {...p} />}
      {name === 'help' && (<><Circle cx="12" cy="12" r="8.5" {...p} /><Path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.7M12 16.8h.01" {...p} /></>)}
      {name === 'heart' && <Path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z" {...p} />}
      {name === 'wifiOff' && <Path d="M3 3l18 18M8.5 16.2a5 5 0 0 1 7 0M5 12.6a10 10 0 0 1 4.4-2.4M19 12.6a10 10 0 0 0-2.3-1.6M2 9a15 15 0 0 1 4.2-2.7M22 9a15 15 0 0 0-9.4-3.5M12 19.5h.01" {...p} />}
      {name === 'alert' && <Path d="M12 4 3 19.5h18zM12 10v4.5M12 17h.01" {...p} />}
      {name === 'user' && (<><Circle cx="12" cy="8.5" r="4" {...p} /><Path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" {...p} /></>)}
      {name === 'volume' && <Path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" {...p} />}
      {name === 'shield' && <Path d="M12 3.5 5 6v5.5c0 4.4 3 7.6 7 9 4-1.4 7-4.6 7-9V6zM9 12l2.2 2.2L15.5 10" {...p} />}
      {name === 'chevronLeft' && <Path d="M14 7l-5 5 5 5" {...p} />}
      {name === 'bolt' && <Path d="M13 3 5 13.5h6L10 21l8-10.5h-6z" {...p} />}
      {name === 'eye' && (<><Path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" {...p} /><Circle cx="12" cy="12" r="3" {...p} /></>)}
      {name === 'eyeOff' && (<><Path d="M6.6 6.9C3.9 8.6 2.5 12 2.5 12S6 18.5 12 18.5c1.9 0 3.5-.6 4.9-1.5M10 5.7c.6-.1 1.3-.2 2-.2 6 0 9.5 6.5 9.5 6.5s-.8 1.6-2.4 3.3M9.9 9.9a3 3 0 0 0 4.2 4.2M3.5 3.5l17 17" {...p} /></>)}
      {name === 'vibrate' && (<><Rect x="7.5" y="4" width="9" height="16" rx="2" {...p} /><Path d="M4 9v6M20 9v6" {...p} /></>)}
      {name === 'play' && <Path d="M8 5.5v13l10.5-6.5z" {...p} />}
      {name === 'pause' && <Path d="M8.5 5.5v13M15.5 5.5v13" {...p} />}
      {name === 'reply' && <Path d="M9.5 7 4.5 12l5 5M4.5 12h9a6 6 0 0 1 6 6v1" {...p} />}
      {name === 'edit' && <Path d="M15.5 4.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z" {...p} />}
      {name === 'link' && <Path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" {...p} />}
      {name === 'at' && (<><Circle cx="12" cy="12" r="3.5" {...p} /><Path d="M15.5 12v1.5a2.5 2.5 0 0 0 5 0V12a8.5 8.5 0 1 0-3.4 6.8" {...p} /></>)}
      {name === 'slash' && <Path d="M15 4 9 20" {...p} />}
      {name === 'camera' && (<><Path d="M4 8.5A2 2 0 0 1 6 6.5h2l1.5-2h5l1.5 2h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" {...p} /><Circle cx="12" cy="13" r="3.5" {...p} /></>)}
      {name === 'sliders' && <Path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4" {...p} />}
      {name === 'star' && <Path d="m12 4 2.4 5 5.4.7-4 3.8 1 5.4L12 16.3 7.2 18.9l1-5.4-4-3.8 5.4-.7z" {...p} />}
      {name === 'cloud' && <Path d="M7 18.5a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18 10a4.3 4.3 0 0 1-.5 8.5z" {...p} />}
      {name === 'rain' && (<><Path d="M7 14.5a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18 6a4.3 4.3 0 0 1-.5 8.5z" {...p} /><Path d="M8 17.5 7 20M12 17.5l-1 2.5M16 17.5l-1 2.5" {...p} /></>)}
      {name === 'plane' && <Path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" transform="rotate(90 12 12)" {...p} />}
      {name === 'bed' && <Path d="M3.5 18.5v-12M3.5 14h17v4.5M20.5 14v-2.5a3 3 0 0 0-3-3h-6.5V14M7.5 11.5h.01" {...p} />}
      {name === 'car' && (<><Path d="M5 16.5V12l2-5h10l2 5v4.5M3.5 12h17M5 16.5h14" {...p} /><Circle cx="8" cy="17" r="1.6" {...p} /><Circle cx="16" cy="17" r="1.6" {...p} /></>)}
      {name === 'box' && <Path d="M4 8 12 4l8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8" {...p} />}
      {name === 'phone' && <Path d="M5 4.5h3l1.5 4-2 1.3a10 10 0 0 0 4.7 4.7l1.3-2 4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 3 6.5a2 2 0 0 1 2-2z" {...p} />}
      {name === 'list' && <Path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" {...p} />}
      {name === 'utensils' && <Path d="M7 3.5v17M4.5 3.5v5a2.5 2.5 0 0 0 5 0v-5M17 20.5v-17c-2 1-3.5 3.5-3.5 7h3.5" {...p} />}
      {name === 'dumbbell' && <Path d="M6.5 7.5v9M17.5 7.5v9M4 10v4M20 10v4M6.5 12h11" {...p} />}
      {name === 'flame' && <Path d="M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-1.5-2-1.5-3C7 9.5 6 12 6 15a6 6 0 0 0 6 6z" {...p} />}
      {name === 'receipt' && <Path d="M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3zM9 8h6M9 11.5h6M9 15h4" {...p} />}
      {name === 'cart' && (<><Path d="M3.5 4.5h2l2.2 10.5h10l2-7.5H6.5" {...p} /><Circle cx="9" cy="19" r="1.4" {...p} /><Circle cx="17" cy="19" r="1.4" {...p} /></>)}
      {name === 'chart' && <Path d="M4 4v16h16M8 16v-4M12 16V8M16 16v-6" {...p} />}
      {name === 'book' && <Path d="M4.5 5A1.5 1.5 0 0 1 6 3.5h13.5v14H6A1.5 1.5 0 0 0 4.5 19zM4.5 19A1.5 1.5 0 0 0 6 20.5h13.5v-3" {...p} />}
      {name === 'translate' && <Path d="M4 6h9M8.5 4v2c0 4-2 7-4.5 8.5M6.5 10c1.2 2 3 3.5 5 4.3M12.5 20.5l4-9.5 4 9.5M14 17h5" {...p} />}
      {name === 'music' && (<><Path d="M9 18V5.5l11-2V16" {...p} /><Circle cx="6.5" cy="18" r="2.5" {...p} /><Circle cx="17.5" cy="16" r="2.5" {...p} /></>)}
      {name === 'film' && (<><Rect x="3.5" y="4.5" width="17" height="15" rx="2.5" {...p} /><Path d="M8 4.5v15M16 4.5v15M3.5 9h4.5M3.5 15h4.5M16 9h4.5M16 15h4.5" {...p} /></>)}
      {name === 'news' && <Path d="M5 4.5h11.5v14a1.5 1.5 0 0 0 1.5 1.5H6a2 2 0 0 1-2-2v-12M16.5 9H20v9.5a1.5 1.5 0 0 1-3 0M8 8.5h5M8 12h5M8 15.5h3" {...p} />}
      {name === 'note' && <Path d="M5 3.5h9.5l4.5 4.5v12.5H5zM14.5 3.5V8H19M8.5 12.5h7M8.5 16h5" {...p} />}
      {name === 'pill' && (<><Rect x="2.8" y="8.5" width="18.4" height="7" rx="3.5" transform="rotate(-45 12 12)" {...p} /><Path d="m8.8 8.8 6.4 6.4" {...p} /></>)}
      {name === 'steps' && <Path d="M8.5 4.5c1.5 0 2.5 1.5 2.5 4s-1 3.5-2.5 3.5S6 11 6 8.5s1-4 2.5-4zM6.5 14.5h4l-.5 3a2 2 0 0 1-3.2 1.1M15.5 8c1.5 0 2.5 1.5 2.5 4s-1 3.5-2.5 3.5S13 14.5 13 12s1-4 2.5-4zM13.5 18h4l-.5 1.5a2 2 0 0 1-3.4.4" {...p} />}
      {name === 'timer' && (<><Circle cx="12" cy="13.5" r="7" {...p} /><Path d="M12 13.5v-3.5M9.5 3.5h5M18.5 7l1.5-1.5" {...p} /></>)}
      {name === 'minus' && <Path d="M5 12h14" {...p} />}
      {name === 'external' && <Path d="M14 4.5h5.5V10M19.5 4.5 11 13M18 14v4.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2h4.5" {...p} />}
      {name === 'bookmark' && <Path d="M6.5 4.5h11v16L12 16.5l-5.5 4z" {...p} />}
      {name === 'flag' && <Path d="M5.5 20.5v-16M5.5 4.5h11l-2 4 2 4h-11" {...p} />}
      {name === 'code' && <Path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.5 5l-3 14" {...p} />}
      {name === 'table' && (<><Rect x="3.5" y="4.5" width="17" height="15" rx="2.5" {...p} /><Path d="M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10" {...p} /></>)}
      {name === 'wrap' && <Path d="M4 6.5h16M4 12h13a3 3 0 0 1 0 6h-4M14.5 16l-2 2 2 2M4 17.5h5" {...p} />}
      {name === 'quote' && <Path d="M9.5 10.5H5.5v-4h4v5c0 2.5-1.5 4.5-4 5M18.5 10.5h-4v-4h4v5c0 2.5-1.5 4.5-4 5" {...p} />}
      {name === 'wind' && <Path d="M3.5 9.5h11a2.5 2.5 0 1 0-2.5-2.5M3.5 14h15a2.5 2.5 0 1 1-2.5 2.5M3.5 18.5h6" {...p} />}
      {name === 'drop' && <Path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z" {...p} />}
      {name === 'bag' && <Path d="M5 8.5h14l-1 12H6zM9 8.5V7a3 3 0 0 1 6 0v1.5" {...p} />}
      {name === 'gift' && <Path d="M4 9h16v3.5H4zM5.5 12.5v8h13v-8M12 9v11.5M12 9C10.5 6 7 5.5 7 7.5S12 9 12 9zM12 9c1.5-3 5-3.5 5-1.5S12 9 12 9z" {...p} />}
      {name === 'grad' && <Path d="M2.5 9 12 4.5 21.5 9 12 13.5zM6.5 11v4.5c1.5 1.5 3.5 2.5 5.5 2.5s4-1 5.5-2.5V11M21.5 9v5" {...p} />}
      {name === 'moonZ' && <Path d="M20 14.2A8 8 0 1 1 9.8 4a6.4 6.4 0 0 0 10.2 10.2zM15 4h3l-3 3.5h3" {...p} />}
      {name === 'filter' && <Path d="M4 5.5h16l-6 7.5v5.5l-4 2v-7.5z" {...p} />}
      {name === 'hash' && <Path d="M9.5 4 8 20M16 4l-1.5 16M4.5 9h15M4 15h15" {...p} />}
      {name === 'more' && <Path d="M6 12h.01M12 12h.01M18 12h.01" {...p} strokeWidth={stroke + 1.4} />}
      {name === 'retry' && <Path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4.2h-4.2" {...p} />}
      {name === 'bluetooth' && <Path d="M7 7.5l10 9-5 4.5v-18l5 4.5-10 9" {...p} />}
      {name === 'brush' && <Path d="M14.5 4.5l5 5-7.5 7.5-5-5zM7 12l-2.5 2.5c-1 1-1 3.5-2 4.5 2.5 0 4-.5 5.5-2L10.5 15" {...p} />}
      {name === 'undo' && <Path d="M9 7.5 4.5 12 9 16.5M4.5 12H15a4.5 4.5 0 0 1 0 9h-2" {...p} />}
      {name === 'layers' && <Path d="M12 4 3.5 8.5 12 13l8.5-4.5zM3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5" {...p} />}
      {name === 'gauge' && <Path d="M4.5 17a8 8 0 1 1 15 0M12 13l3.5-4" {...p} />}
      {name === 'wave' && <Path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2" {...p} />}
      {name === 'zoom' && <Path d="M11 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM20 20l-4.2-4.2M11 8.5v5M8.5 11h5" {...p} />}
      {name === 'fingerprint' && <Path d="M7 18.5c1-2 1.5-4 1.5-6.5a3.5 3.5 0 0 1 7 0c0 2-.3 4-1 6M12 12c0 3-.8 5.5-2.2 8M5 15c.5-1 .5-2 .5-3A6.5 6.5 0 0 1 18 9.5M18.5 13c0 2.5-.5 4.5-1.2 6.5" {...p} />}
      {name === 'bell' && <Path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0" {...p} />}
    </Svg>
  );
}
