import { Button, Code, Stack, Text, Title } from "@mantine/core";
import { IconAlertTriangle } from "@tabler/icons-react";
import { Component, type ErrorInfo, type ReactNode } from "react";

interface PageErrorBoundaryProps {
  children: ReactNode;
  /**
   * Identifies the page being shown, normally the current path. When it
   * changes, a caught error is dropped so the next page gets a clean start.
   */
  resetKey: string;
}

interface PageErrorBoundaryState {
  error: Error | null;
}

/**
 * Contains a render failure to the page that caused it.
 *
 * Without a boundary React unmounts the whole tree when a component throws
 * while rendering, which leaves a blank window and no way to navigate away.
 * Placed around the page content only, the sidebar and top bar stay mounted,
 * so the user can move elsewhere or retry.
 *
 * Error boundaries must be class components; React has no hook equivalent.
 */
export class PageErrorBoundary extends Component<
  PageErrorBoundaryProps,
  PageErrorBoundaryState
> {
  state: PageErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): PageErrorBoundaryState {
    return { error: error instanceof Error ? error : new Error(String(error)) };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Page failed to render", error, info.componentStack);
  }

  componentDidUpdate(previous: PageErrorBoundaryProps) {
    if (this.state.error && previous.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  private retry = () => {
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <Stack role="alert" align="flex-start" gap="sm" py="xl">
        <IconAlertTriangle
          size={32}
          color="var(--mantine-color-red-6)"
          aria-hidden="true"
        />
        <Title order={2}>This page could not be displayed</Title>
        <Text c="dimmed" maw={560}>
          Something went wrong while showing this page. The rest of the app
          still works: try again, or go somewhere else from the sidebar.
        </Text>
        {error.message && <Code block>{error.message}</Code>}
        <Button variant="default" onClick={this.retry}>
          Try again
        </Button>
      </Stack>
    );
  }
}
