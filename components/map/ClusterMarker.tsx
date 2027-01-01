/**
 * FlowLab Almaty — Маркер проблемной зоны (32px).
 * Цифры рендерятся системным шрифтом — стабильно на Android/iOS.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Marker } from 'react-native-maps';

import { getCategory } from '@/constants/categories';
import { FontWeight } from '@/constants/theme';
import { ProblemCluster } from '@/types';

interface Props {
  cluster: ProblemCluster;
  onPress: () => void;
}

const MARKER_SIZE = 32;

export function ClusterMarker({ cluster, onPress }: Props) {
  const category = getCategory(cluster.categoryId);
  const color = category?.color ?? '#168C83';

  return (
    <Marker
      coordinate={{ latitude: cluster.centerLatitude, longitude: cluster.centerLongitude }}
      onPress={onPress}
      tracksViewChanges>
      <View
        style={[
          styles.marker,
          {
            width: MARKER_SIZE,
            height: MARKER_SIZE,
            borderRadius: MARKER_SIZE / 2,
            backgroundColor: color,
            borderColor: cluster.isProblem ? '#DC2626' : '#fff',
            borderWidth: cluster.isProblem ? 3 : 2,
          },
        ]}>
        <Text style={styles.count} numberOfLines={1} adjustsFontSizeToFit>
          {cluster.reportsCount > 99 ? '99+' : cluster.reportsCount}
        </Text>
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  marker: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  count: {
    color: '#fff',
    fontWeight: FontWeight.bold,
    fontSize: 13,
    lineHeight: 15,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 1,
  },
});