import { Box, Button, Group, Stack, Title } from "@mantine/core";
import { IconLayoutDashboard } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { HomeLayoutEditor } from "@/components/home/HomeLayoutEditor";
import { resolveHomeLayout } from "@/components/home/homeLayout";
import { BulkSelectionToolbar } from "@/components/library/BulkSelectionToolbar";
import { RecommendedSection } from "@/components/library/RecommendedSection";
import { RecommendationsWidget } from "@/components/recommendations/RecommendationsWidget";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useUserPreference } from "@/hooks/useUserPreference";

export function Home() {
  useDocumentTitle("Home");
  const [storedLayout, setStoredLayout] = useUserPreference("home.layout");
  const [editing, setEditing] = useState(false);
  const layout = useMemo(() => resolveHomeLayout(storedLayout), [storedLayout]);

  return (
    <Box pt={0} pb="xl" px="md">
      <Stack gap="lg">
        <Group justify="space-between" align="center" gap="sm">
          <Title order={1}>Home</Title>
          {!editing && (
            <Button
              variant="default"
              leftSection={<IconLayoutDashboard size={16} />}
              onClick={() => setEditing(true)}
            >
              Customise
            </Button>
          )}
        </Group>
        {editing ? (
          <HomeLayoutEditor
            layout={layout}
            onSave={(next) => {
              setStoredLayout(next);
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <>
            {/* Bulk Selection Toolbar - shows when items are selected */}
            <BulkSelectionToolbar />
            <RecommendedSection libraryId="all" layout={layout} />
            <RecommendationsWidget />
          </>
        )}
      </Stack>
    </Box>
  );
}
