import { Box, Stack, Title } from "@mantine/core";
import { useMemo } from "react";
import { resolveHomeLayout } from "@/components/home/homeLayout";
import { BulkSelectionToolbar } from "@/components/library/BulkSelectionToolbar";
import { RecommendedSection } from "@/components/library/RecommendedSection";
import { RecommendationsWidget } from "@/components/recommendations/RecommendationsWidget";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useUserPreference } from "@/hooks/useUserPreference";

export function Home() {
  useDocumentTitle("Home");
  const [storedLayout] = useUserPreference("home.layout");
  const layout = useMemo(() => resolveHomeLayout(storedLayout), [storedLayout]);

  return (
    <Box pt={0} pb="xl" px="md">
      <Stack gap="lg">
        <Title order={1}>Home</Title>
        {/* Bulk Selection Toolbar - shows when items are selected */}
        <BulkSelectionToolbar />
        <RecommendedSection libraryId="all" layout={layout} />
        <RecommendationsWidget />
      </Stack>
    </Box>
  );
}
