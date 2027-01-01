/**
 * FlowLab Almaty — экран настроек.
 */

import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SafeScreen } from '@/components/ui/SafeScreen';
import { Colors, FontSize, FontWeight, Radius, Spacing } from '@/constants/theme';
import { useColorScheme, useThemePreference, type ThemePreference } from '@/hooks/use-color-scheme';
import { useI18n, useTranslation, SUPPORTED_LOCALES, AppLocale } from '@/lib/i18n';
import { useFlowStore } from '@/store/useFlowStore';

export default function SettingsScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { t, locale } = useTranslation();
  const setLocale = useI18n((state) => state.setLocale);
  const [themePref, setThemePref] = useThemePreference();
  const resetDemo = useFlowStore((s) => s.resetDemoData);
  const clearCache = useFlowStore((s) => s.clearCache);
  const wipeAll = useFlowStore((s) => s.wipeAll);

  const [showLangPicker, setShowLangPicker] = useState(false);

  const localeLabels: Record<AppLocale, string> = {
    kk: '🇰🇿 Қазақша',
    ru: '🇷🇺 Русский',
    en: '🇬🇧 English',
  };

  const themeLabels: Record<ThemePreference, { icon: string; label: string }> = {
    system: { icon: '🌓', label: t('settings.themeSystem') },
    light: { icon: '☀️', label: t('settings.themeLight') },
    dark: { icon: '🌙', label: t('settings.themeDark') },
  };

  const themeCycle: ThemePreference[] = ['system', 'light', 'dark'];
  const cycleTheme = () => {
    const idx = themeCycle.indexOf(themePref);
    setThemePref(themeCycle[(idx + 1) % themeCycle.length]);
  };

  const handleResetDemo = () => {
    Alert.alert(t('common.confirm'), t('settings.resetDemoConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.confirm'),
        style: 'destructive',
        onPress: async () => {
          await resetDemo();
          Alert.alert(t('common.success'), t('settings.resetDemo') + ' ✅');
        },
      },
    ]);
  };

  const handleClearCache = async () => {
    await clearCache();
    Alert.alert(t('common.success'), t('settings.clearCacheSuccess'));
  };

  const handleWipeAll = () => {
    Alert.alert(t('common.confirm'), t('settings.wipeConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.confirm'),
        style: 'destructive',
        onPress: async () => {
          await wipeAll();
        },
      },
    ]);
  };

  return (
    <SafeScreen type="tab">
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>{t('settings.title')}</Text>

        {/* О проекте */}
        <Card style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>🏙️ {t('settings.about')}</Text>
          <Text style={[styles.sectionDesc, { color: colors.textMuted }]}>
            {t('settings.aboutText')}
          </Text>
        </Card>

        {/* Язык */}
        <Card style={{ ...styles.card, marginTop: Spacing.md }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>🌐 {t('language.title')}</Text>
          <Text style={[styles.sectionDesc, { color: colors.textMuted }]}>
            {t('settings.languageDesc')}
          </Text>

          <Pressable
            onPress={() => setShowLangPicker((v) => !v)}
            style={[styles.selectButton, { backgroundColor: colors.surfaceSecondary, borderColor: colors.border }]}>
            <Text style={{ color: colors.text, fontSize: FontSize.md, fontWeight: FontWeight.medium }}>
              {localeLabels[locale]}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: FontSize.sm }}>
              {showLangPicker ? '▲' : '▼'}
            </Text>
          </Pressable>

          {showLangPicker && (
            <View style={[styles.pickerContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {SUPPORTED_LOCALES.map((l) => (
                <Pressable
                  key={l}
                  onPress={async () => {
                    await setLocale(l);
                    setShowLangPicker(false);
                  }}
                  style={[
                    styles.pickerOption,
                    {
                      backgroundColor: l === locale ? colors.primary + '20' : 'transparent',
                      borderBottomColor: colors.border,
                    },
                  ]}>
                  <Text style={{ color: l === locale ? colors.primary : colors.text, fontSize: FontSize.md }}>
                    {localeLabels[l]}
                  </Text>
                  {l === locale && <Text style={{ color: colors.primary }}>✓</Text>}
                </Pressable>
              ))}
            </View>
          )}
        </Card>

        {/* Тема */}
        <Card style={{ ...styles.card, marginTop: Spacing.md }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>🎨 {t('settings.theme')}</Text>
          <Text style={[styles.sectionDesc, { color: colors.textMuted }]}>
            {t('settings.themeDesc')}
          </Text>

          <Pressable
            onPress={cycleTheme}
            style={[styles.selectButton, { backgroundColor: colors.surfaceSecondary, borderColor: colors.border }]}>
            <Text style={{ color: colors.text, fontSize: FontSize.md, fontWeight: FontWeight.medium }}>
              {themeLabels[themePref].icon} {themeLabels[themePref].label}
            </Text>
          </Pressable>
        </Card>

        {/* Демо-данные */}
        <Card style={{ ...styles.card, marginTop: Spacing.md }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>🧪 {t('settings.demoData')}</Text>
          <Text style={[styles.sectionDesc, { color: colors.textMuted }]}>
            {t('settings.demoDataDesc')}
          </Text>
          <Button
            title={t('settings.resetDemo')}
            variant="secondary"
            icon="arrow.counterclockwise"
            onPress={handleResetDemo}
          />
        </Card>

        {/* Кэш */}
        <Card style={{ ...styles.card, marginTop: Spacing.md }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>💾 {t('settings.cache')}</Text>
          <Text style={[styles.sectionDesc, { color: colors.textMuted }]}>
            {t('settings.cacheDesc')}
          </Text>
          <Button
            title={t('settings.clearCache')}
            variant="secondary"
            icon="trash.fill"
            onPress={handleClearCache}
          />
        </Card>

        {/* Опасная зона */}
        <Card style={{ ...styles.card, marginTop: Spacing.md, borderColor: colors.danger + '40' }}>
          <Text style={[styles.sectionTitle, { color: colors.danger }]}>⚠️ {t('settings.wipe')}</Text>
          <Text style={[styles.sectionDesc, { color: colors.textMuted }]}>
            {t('settings.wipeDesc')}
          </Text>
          <Button
            title={t('settings.wipe')}
            variant="danger"
            icon="trash.fill"
            onPress={handleWipeAll}
          />
        </Card>

        {/* Версия */}
        <Card style={{ ...styles.card, marginTop: Spacing.md, marginBottom: Spacing.xxl }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>ℹ️ {t('settings.version')}</Text>
          <Text style={{ color: colors.textMuted, fontSize: FontSize.sm }}>
            FlowLab Almaty v1.0.0 (build 2026.11)
          </Text>
        </Card>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.lg, paddingBottom: Spacing.xxl },
  title: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, marginBottom: Spacing.lg },
  card: { marginBottom: 0 },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, marginBottom: Spacing.xs },
  sectionDesc: { fontSize: FontSize.sm, marginBottom: Spacing.md },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderWidth: 1,
    borderRadius: Radius.md,
  },
  pickerContainer: {
    marginTop: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  pickerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});