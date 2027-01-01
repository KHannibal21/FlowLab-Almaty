/**
 * FlowLab Almaty — Маркер одиночного сообщения (24px).
 *
 * Почему без IconSymbol: MaterialIcons/SF Symbols не рендерятся
 * в кастомных View-маркерах react-native-maps на Android,
 * потому что BitmapDescriptorFactory.fromView() захватывает View
 * синхронно, а шрифт загружается асинхронно.
 *
 * Решение: цветной круг с внутренней точкой — стабильно отображается на Android.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Marker } from 'react-native-maps';

import { getCategory } from '@/constants/categories';
import { Report } from '@/types';

interface Props {
  report: Report;
  title: string;
}

const MARKER_SIZE = 24;
const INNER_DOT_SIZE = 10;

export function ReportMarker({ report, title }: Props) {
  const category = getCategory(report.categoryId);
  const color = category?.color ?? '#64748B';

  return (
    <Marker
      coordinate={{ latitude: report.latitude, longitude: report.longitude }}
      title={title}
      description={report.description ?? undefined}
      tracksViewChanges>
      <View
        style={[
          styles.outer,
          {
            width: MARKER_SIZE,
            height: MARKER_SIZE,
            borderRadius: MARKER_SIZE / 2,
            backgroundColor: color,
          },
        ]}>
        <View
          style={[
            styles.inner,
            {
              width: INNER_DOT_SIZE,
              height: INNER_DOT_SIZE,
              borderRadius: INNER_DOT_SIZE / 2,
              backgroundColor: '#fff',
            },
          ]}
        />
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  inner: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2,
  },
});