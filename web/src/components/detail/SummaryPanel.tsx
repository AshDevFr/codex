import { UnstyledButton } from "@mantine/core";
import { IconAlignLeft } from "@tabler/icons-react";
import { useId, useState } from "react";
import { SectionPanel } from "@/components/ui";
import classes from "./SummaryPanel.module.css";

// Roughly six lines in a half-width panel. Line count cannot be measured
// before layout, so length and paragraph breaks stand in for it.
const LONG_CHARS = 480;
const LONG_PARAGRAPHS = 4;

function isLong(text: string): boolean {
  return text.length > LONG_CHARS || text.split(/\n+/).length > LONG_PARAGRAPHS;
}

interface SummaryPanelProps {
  summary: string | null | undefined;
}

/**
 * The description of a series or book. Renders nothing when there is none,
 * so the page never shows an empty box. A long summary starts collapsed.
 */
export function SummaryPanel({ summary }: SummaryPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const textId = useId();
  const text = summary?.trim();
  if (!text) return null;

  const long = isLong(text);

  return (
    <SectionPanel title="Summary" icon={<IconAlignLeft size={18} />}>
      <p
        id={textId}
        className={classes.text}
        data-clamped={(long && !expanded) || undefined}
      >
        {text}
      </p>
      {long && (
        <UnstyledButton
          className={classes.toggle}
          aria-expanded={expanded}
          aria-controls={textId}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Show less" : "Show more"}
        </UnstyledButton>
      )}
    </SectionPanel>
  );
}
