import React from 'react';
import { Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Colors, FontSize, FontWeight, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTranslation } from '@/lib/i18n';
import { AIAnalysisResult } from '@/types';

export function AIAnalysisView({ result }: { result: AIAnalysisResult }) {
  const colors = Colors[useColorScheme() ?? 'light'];
  const { t } = useTranslation();

  return (
    <View style={{ marginTop: Spacing.xl }}>
      <Text
        style={{
          color: colors.textMuted,
          fontSize: FontSize.xs,
          textAlign: 'center',
          marginBottom: Spacing.sm,
        }}>
        {t('cluster.aiDisclaimer')}
      </Text>
      <Text
        style={{
          color: colors.textMuted,
          fontSize: FontSize.xs,
          textAlign: 'center',
          marginBottom: Spacing.md,
        }}>
        {t('cluster.model')}: {result.model}
      </Text>

      <Card style={{ marginTop: Spacing.md }}>
        <Text style={{ color: colors.text, fontSize: FontSize.md, fontWeight: FontWeight.semibold, marginBottom: Spacing.sm }}>
          {t('cluster.summary')}
        </Text>
        <Text style={{ color: colors.text }}>{result.summary}</Text>
      </Card>

      {result.possibleCauses.length > 0 && (
        <Card style={{ marginTop: Spacing.md }}>
          <Text style={{ color: colors.text, fontSize: FontSize.md, fontWeight: FontWeight.semibold, marginBottom: Spacing.sm }}>
            {t('cluster.causes')}
          </Text>
          {result.possibleCauses.map((cause, index) => (
            <Text key={`${index}-${cause}`} style={{ color: colors.text, marginTop: Spacing.xs }}>
              • {cause}
            </Text>
          ))}
        </Card>
      )}

      {result.recommendations.length > 0 && (
        <Card style={{ marginTop: Spacing.md }}>
          <Text style={{ color: colors.text, fontSize: FontSize.md, fontWeight: FontWeight.semibold, marginBottom: Spacing.sm }}>
            {t('cluster.recommendations')}
          </Text>
          {result.recommendations.map((recommendation, index) => (
            <Text key={`${index}-${recommendation}`} style={{ color: colors.text, marginTop: Spacing.xs }}>
              💡 {recommendation}
            </Text>
          ))}
        </Card>
      )}

      <Card style={{ marginTop: Spacing.md }}>
        <Text style={{ color: colors.text, fontSize: FontSize.md, fontWeight: FontWeight.semibold, marginBottom: Spacing.sm }}>
          {t('cluster.confidence')}
        </Text>
        <Text style={{ color: colors.text }}>{t(`confidence.${result.confidence}`)}</Text>
        <Text
          style={{
            color: colors.text,
            fontSize: FontSize.md,
            fontWeight: FontWeight.semibold,
            marginTop: Spacing.md,
            marginBottom: Spacing.sm,
          }}>
          {t('cluster.limitations')}
        </Text>
        <Text style={{ color: colors.text }}>{result.limitations}</Text>
      </Card>
    </View>
  );
}
