/**
 * FlowLab Almaty — Создание нового сообщения.
 */

import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT, type MapPressEvent } from 'react-native-maps';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SafeScreen } from '@/components/ui/SafeScreen';
import { CATEGORIES } from '@/constants/categories';
import { DEMO_ALMATY_CENTER } from '@/constants/config';
import { DARK_MAP_STYLE } from '@/constants/map-style';
import { Colors, FontSize, FontWeight, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from '@/lib/i18n';
import { useFlowStore } from '@/store/useFlowStore';
import { CategoryId } from '@/types';
import { requestLocation, LocationPermissionError } from '@/services/locationService';
import { pickFromGallery, takePhoto, deleteImage, PhotoPermissionError } from '@/services/imageService';

export default function NewReportScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { t } = useTranslation();
  const router = useRouter();
  const addReport = useFlowStore((s) => s.addReport);

  const [categoryId, setCategoryId] = useState<CategoryId | null>(null);
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState(DEMO_ALMATY_CENTER.latitude);
  const [longitude, setLongitude] = useState(DEMO_ALMATY_CENTER.longitude);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [detecting, setDetecting] = useState(false);

  async function handleDetect() {
    setDetecting(true);
    try {
      const loc = await requestLocation();
      setLatitude(loc.latitude);
      setLongitude(loc.longitude);
    } catch (err) {
      if (err instanceof LocationPermissionError) {
        Alert.alert(t('common.error'), t('errors.locationPermission'));
      } else {
        Alert.alert(t('common.error'), t('errors.generic'));
      }
    } finally {
      setDetecting(false);
    }
  }

  async function handlePick() {
    try {
      const uri = await pickFromGallery();
      setImageUri(uri);
    } catch (err) {
      if (err instanceof PhotoPermissionError) {
        Alert.alert(t('common.error'), t('errors.photoPermission'));
      }
    }
  }

  async function handleCamera() {
    try {
      const uri = await takePhoto();
      setImageUri(uri);
    } catch (err) {
      if (err instanceof PhotoPermissionError) {
        Alert.alert(t('common.error'), t('errors.photoPermission'));
      }
    }
  }

  async function handleRemovePhoto() {
    if (imageUri) {
      await deleteImage(imageUri);
      setImageUri(null);
    }
  }

  function handleMapPress(e: MapPressEvent) {
    const coord = e.nativeEvent.coordinate;
    if (coord) {
      setLatitude(coord.latitude);
      setLongitude(coord.longitude);
    }
  }

  async function handleSubmit() {
    if (!categoryId) {
      Alert.alert(t('common.error'), t('report.errorCategory'));
      return;
    }
    setSubmitting(true);
    try {
      await addReport({
        categoryId,
        description: description.trim(),
        latitude,
        longitude,
        imageUri,
        createdAt: new Date().toISOString(),
        status: 'new',
        isDemo: false,
        authorId: 'local-user',
      });
      Alert.alert(t('common.success'), t('report.success'), [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert(t('common.error'), t('errors.generic'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeScreen type="stack" keyboardAware headerShown>
      <Stack.Screen
        options={{
          headerShown: true,
          title: t('report.title'),
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.primary,
        }}
      />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.label, { color: colors.text }]}>{t('common.category')} *</Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => setCategoryId(c.id)}
              style={[
                styles.categoryChip,
                {
                  backgroundColor: categoryId === c.id ? c.color : colors.surface,
                  borderColor: categoryId === c.id ? c.color : colors.border,
                },
              ]}>
              <Text style={{ fontSize: 18 }}>{c.emoji}</Text>
              <Text
                style={{
                  color: categoryId === c.id ? '#fff' : colors.text,
                  fontSize: FontSize.xs,
                  marginTop: 2,
                  textAlign: 'center',
                }}
                numberOfLines={2}>
                {t(c.nameKey as Parameters<typeof t>[0])}
              </Text>
            </Pressable>
          ))}
        </View>
        {!categoryId && <Text style={{ color: colors.danger, fontSize: FontSize.xs }}>{t('report.errorCategory')}</Text>}

        <Input
          label={t('common.description')}
          placeholder={t('report.descriptionPlaceholder')}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          style={{ minHeight: 100, textAlignVertical: 'top' }}
        />

        <Text style={[styles.label, { color: colors.text }]}>{t('report.locationTitle')} *</Text>
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            provider={PROVIDER_DEFAULT}
            customMapStyle={scheme === 'dark' ? DARK_MAP_STYLE : []}
            initialRegion={{
              latitude,
              longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            onPress={handleMapPress}>
            <Marker coordinate={{ latitude, longitude }} />
          </MapView>
        </View>
        <Text style={{ color: colors.textMuted, fontSize: FontSize.xs, marginTop: Spacing.xs }}>
          {t('report.manualHint')}: {latitude.toFixed(5)}, {longitude.toFixed(5)}
        </Text>
        <Button
          title={detecting ? t('report.locating') : t('report.detectLocation')}
          variant="secondary"
          icon="location.fill"
          onPress={handleDetect}
          loading={detecting}
          style={{ marginTop: Spacing.sm }}
        />

        <Text style={[styles.label, { color: colors.text, marginTop: Spacing.lg }]}>{t('common.photo')}</Text>
        {imageUri ? (
          <View>
            <Image source={{ uri: imageUri }} style={styles.preview} />
            <Button title={t('report.removePhoto')} variant="secondary" onPress={handleRemovePhoto} style={{ marginTop: Spacing.sm }} />
          </View>
        ) : (
          <View style={styles.photoButtons}>
            <Button
              title={t('report.takePhoto')}
              variant="secondary"
              icon="camera.fill"
              onPress={handleCamera}
              style={{ flex: 1, marginRight: Spacing.sm }}
            />
            <Button
              title={t('report.fromGallery')}
              variant="secondary"
              icon="photo.fill"
              onPress={handlePick}
              style={{ flex: 1, marginLeft: Spacing.sm }}
            />
          </View>
        )}

        <Button
          title={t('report.submit')}
          icon="paperplane.fill"
          onPress={handleSubmit}
          disabled={!categoryId || submitting}
          loading={submitting}
          style={{ marginTop: Spacing.xl }}
        />
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  label: { fontSize: FontSize.md, fontWeight: FontWeight.semibold, marginBottom: Spacing.sm },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.md },
  categoryChip: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.sm,
    borderWidth: 1,
  },
  mapContainer: { height: 240, borderRadius: Radius.lg, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: '#ccc' },
  map: { flex: 1 },
  preview: { width: '100%', height: 200, borderRadius: Radius.md },
  photoButtons: { flexDirection: 'row' },
});