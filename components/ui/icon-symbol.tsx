/**
 * FlowLab Almaty — кроссплатформенные иконки.
 *
 * iOS: нативные SF Symbols (optimal rendering, automatic scaling).
 * Android / Web: MaterialIcons из @expo/vector-icons (fallback).
 *
 * ВАЖНО (senior-note):
 * `as const satisfies Partial<IconMapping>` гарантирует compile-time проверку:
 * - ключи — существующие SF Symbols (тип из expo-symbols);
 * - значения — существующие имена MaterialIcons.
 * Любая опечатка упадёт на сборке, а не в рантайме.
 *
 * Эмодзи-иконки в UI допустимы точечно (бейджи, пустые состояния) — см. lib/i18n.
 */

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;

/**
 * SF Symbols → Material Icons mappings.
 * Сгруппировано по доменам приложения.
 */
const MAPPING = {
  /* ------------------------------ Навигация ------------------------------ */
  'house.fill': 'home',
  house: 'home',
  'map.fill': 'map',
  map: 'map',
  'list.bullet': 'list',
  'clock.arrow.circlepath': 'history',
  'chart.bar.fill': 'insert-chart',
  'chart.pie.fill': 'pie-chart',
  'chart.line.uptrend.xyaxis': 'show-chart',
  'chart.bar.xaxis': 'assessment',
  'square.grid.2x2.fill': 'dashboard',

  /* ---------------------------- Действия / CRUD --------------------------- */
  'plus.circle.fill': 'add-circle',
  plus: 'add',
  'minus.circle.fill': 'remove-circle',
  'xmark.circle.fill': 'cancel',
  xmark: 'close',
  'checkmark.circle.fill': 'check-circle',
  checkmark: 'check',
  'pencil': 'create',
  'pencil.circle.fill': 'create',
  'square.and.pencil': 'edit',
  'trash.fill': 'delete',
  'square.and.arrow.up': 'share',
  'square.and.arrow.down': 'save',
  'paperplane.fill': 'send',
  'arrow.clockwise': 'refresh',
  'arrow.counterclockwise': 'restore',
  'arrow.down.circle.fill': 'file-download',
  'arrow.up.circle.fill': 'file-upload',
  'link.circle.fill': 'link',
  'magnifyingglass': 'search',
  'magnifyingglass.circle.fill': 'search',
  'slider.horizontal.3': 'tune',
  'line.3.horizontal': 'menu',
  'line.3.horizontal.circle.fill': 'menu',
  'ellipsis.circle.fill': 'more-horiz',

  /* ------------------------------ Стрелки -------------------------------- */
  'chevron.left': 'chevron-left',
  'chevron.right': 'chevron-right',
  'chevron.up': 'keyboard-arrow-up',
  'chevron.down': 'keyboard-arrow-down',
  'chevron.left.forwardslash.chevron.right': 'code',
  'arrow.left': 'arrow-back',
  'arrow.right': 'arrow-forward',
  'arrow.up': 'arrow-upward',
  'arrow.down': 'arrow-downward',
  'arrow.up.forward': 'north-east',

  /* --------------------------- Геолокация / карта ------------------------- */
  'location.fill': 'place',
  'location.circle.fill': 'my-location',
  'location.slash.fill': 'gps-off',
  'location.north.fill': 'navigation',
  'mappin.circle.fill': 'place',
  'mappin.and.ellipse': 'map',
  'circle.dashed': 'radio-button-unchecked',
  'square.stack.3d.up.fill': 'layers',
  'safari.fill': 'explore',

  /* ------------------------------ Категории ------------------------------- */
  'car.fill': 'directions-car',
  'car.circle.fill': 'directions-car',
  'bus.fill': 'directions-bus',
  'tram.fill': 'tram',
  bicycle: 'directions-bike',
  'figure.walk': 'directions-walk',
  'p.square.fill': 'local-parking',
  nosign: 'block',
  'arrow.up.right.circle.fill': 'directions',
  'wrench.and.screwdriver.fill': 'build',
  'exclamationmark.triangle.fill': 'warning',

  /* ------------------------------ AI / анализ ----------------------------- */
  'brain.head.profile': 'psychology',
  sparkles: 'auto-awesome',
  'lightbulb.fill': 'wb-incandescent',
  'checkmark.seal.fill': 'verified',
  'cpu.fill': 'memory',
  'bolt.fill': 'bolt',

  /* ---------------------------- Статусы / алерты -------------------------- */
  'exclamationmark.circle.fill': 'error',
  'exclamationmark.octagon.fill': 'report',
  'questionmark.circle.fill': 'help',
  'info.circle': 'info-outline',
  'info.circle.fill': 'info',
  'checkmark.seal': 'verified',
  'xmark.seal.fill': 'cancel',

  /* ------------------------------- Время ---------------------------------- */
  'clock.fill': 'schedule',
  timer: 'timer',
  calendar: 'today',
  'calendar.circle.fill': 'event',

  /* ------------------------------ Люди / соц ------------------------------ */
  'person.fill': 'person',
  'person.crop.circle.fill': 'account-circle',
  'person.2.fill': 'people',
  'star.fill': 'star',
  'heart.fill': 'favorite',
  'bookmark.fill': 'bookmark',
  'flag.fill': 'flag',
  'bell.fill': 'notifications',
  'bell.slash.fill': 'notifications-off',

  /* ------------------------------- Медиа ---------------------------------- */
  'camera.fill': 'camera',
  'photo.fill': 'image',
  'photo.on.rectangle.angled': 'photo-library',
  'doc.text.fill': 'description',
  'folder.fill': 'folder',
  'message.fill': 'message',
  'envelope.fill': 'email',
  'phone.fill': 'call',

  /* ---------------------------- Система / прочее -------------------------- */
  'gearshape': 'settings',
  'gearshape.fill': 'settings',
  globe: 'public',
  textformat: 'translate',
  'moon.fill': 'brightness-3',
  'sun.max.fill': 'wb-sunny',
  'cloud.fill': 'cloud',
  'icloud.slash': 'cloud-off',
  'wifi.slash': 'wifi-off',
  airplane: 'flight',
  'eye.fill': 'visibility',
  'eye.slash.fill': 'visibility-off',
  'lock.fill': 'lock',
  'lock.open.fill': 'lock-open',
  'externaldrive.fill': 'storage',
  'ladybug.fill': 'bug-report',
  'speedometer': 'speed',
  'flame.fill': 'local-fire-department',
  'drop.fill': 'opacity',
} as const satisfies Partial<IconMapping>;

export type IconSymbolName = keyof typeof MAPPING;

/**
 * Иконка: нативные SF Symbols на iOS, MaterialIcons на Android/Web.
 * API совместим с шаблонным IconSymbol (name/size/color/style/weight).
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}