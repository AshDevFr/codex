import {
  Box,
  Button,
  ColorInput,
  Group,
  NumberInput,
  SegmentedControl,
  Select,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { IconAdjustments, IconPalette, IconSun } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { SectionPanel } from "@/components/ui";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useUserPreference } from "@/hooks/useUserPreference";
import {
  CUSTOM_PALETTE_ID,
  isHexColor,
  maxReadableTint,
  PALETTES,
  type Palette,
  paletteSurface,
  resolvePalette,
} from "@/palette";
import type { TypedPreferences } from "@/types/preferences";
import classes from "./AppearanceSettings.module.css";

type CustomPalette = NonNullable<TypedPreferences["ui.palette_custom"]>;

const copyOf = (preset: Palette): CustomPalette => ({
  base: preset.id,
  accent: preset.accent,
  tintDark: preset.tintDark,
  tintLight: preset.tintLight,
});

const SCHEME_OPTIONS = [
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
  { label: "System", value: "system" },
];

export function AppearanceSettings() {
  useDocumentTitle("Appearance");
  const [scheme, setScheme] = useUserPreference("ui.theme");
  const [selected, setSelected] = useUserPreference("ui.palette");
  const [storedCustom, setStoredCustom] =
    useUserPreference("ui.palette_custom");

  const active = resolvePalette(selected, storedCustom);
  const isCustom = active.id === CUSTOM_PALETTE_ID;
  // What Custom looks like right now: the stored one, or, before the user
  // has made one, the palette in use, which is what it will start as.
  const customPreview = storedCustom
    ? resolvePalette(CUSTOM_PALETTE_ID, storedCustom)
    : active;

  const choose = (id: string) => {
    if (id === CUSTOM_PALETTE_ID && !storedCustom) {
      // First time: Custom begins as a copy of the palette in use.
      setStoredCustom(copyOf(active));
    }
    setSelected(id);
  };

  return (
    <Box py="xl">
      <Stack gap="lg">
        <Title order={1}>Appearance</Title>

        <SectionPanel title="Theme" icon={<IconSun size={18} />}>
          <Group justify="space-between" gap="md">
            <Text size="sm" c="dimmed">
              Light, dark, or whatever your device is set to.
            </Text>
            <SegmentedControl
              aria-label="Color scheme"
              value={scheme}
              onChange={(value) =>
                setScheme(value as TypedPreferences["ui.theme"])
              }
              data={SCHEME_OPTIONS}
            />
          </Group>
        </SectionPanel>

        <SectionPanel
          title="Palette"
          icon={<IconPalette size={18} />}
          subtitle="The accent color and how much of it tints the surfaces"
        >
          <div
            className={classes.swatches}
            role="radiogroup"
            aria-label="Palette"
          >
            {[
              ...PALETTES,
              { ...customPreview, id: CUSTOM_PALETTE_ID, label: "Custom" },
            ].map((palette) => (
              <label key={palette.id} className={classes.swatch}>
                <input
                  type="radio"
                  name="palette"
                  aria-label={palette.label}
                  checked={active.id === palette.id}
                  onChange={() => choose(palette.id)}
                />
                <span
                  className={classes.chip}
                  aria-hidden="true"
                  style={{
                    backgroundColor: paletteSurface(palette, "dark", "panel"),
                    ["--swatch-accent" as string]: palette.accent,
                  }}
                />
                <Text size="sm" fw={500}>
                  {palette.label}
                </Text>
              </label>
            ))}
          </div>
        </SectionPanel>

        {isCustom && storedCustom && (
          <CustomPaletteEditor
            custom={storedCustom}
            resolved={active}
            onChange={setStoredCustom}
          />
        )}
      </Stack>
    </Box>
  );
}

function CustomPaletteEditor({
  custom,
  resolved,
  onChange,
}: {
  custom: CustomPalette;
  /** `custom` after repair and clamping: what is actually applied. */
  resolved: Palette;
  onChange: (next: CustomPalette) => void;
}) {
  const base = resolvePalette(custom.base, null);

  // What is typed in the accent field. It is only applied once it is a
  // complete color, so it needs somewhere to live while it is half typed;
  // it follows the applied accent when that changes from elsewhere.
  const [accentDraft, setAccentDraft] = useState(resolved.accent);
  useEffect(() => setAccentDraft(resolved.accent), [resolved.accent]);
  const patch = (change: Partial<CustomPalette>) =>
    onChange({
      base: base.id,
      accent: resolved.accent,
      tintDark: resolved.tintDark,
      tintLight: resolved.tintLight,
      ...change,
    });

  const tintField = (
    label: string,
    key: "tintDark" | "tintLight",
    scheme: "dark" | "light",
  ) => {
    const max = maxReadableTint(resolved.accent, scheme);
    return (
      <NumberInput
        label={label}
        description={`0 to ${max}%. Higher would make dimmed text hard to read with this accent.`}
        value={resolved[key]}
        min={0}
        max={max}
        step={1}
        suffix="%"
        allowDecimal={false}
        allowNegative={false}
        clampBehavior="strict"
        onChange={(value) => {
          if (typeof value === "number") patch({ [key]: value });
        }}
      />
    );
  };

  return (
    <SectionPanel
      title="Custom palette"
      icon={<IconAdjustments size={18} />}
      subtitle="A copy of a preset that you can change. The presets stay as they are."
      actions={
        <Button variant="default" onClick={() => onChange(copyOf(base))}>
          Reset to {base.label}
        </Button>
      }
    >
      <div className={classes.fields}>
        <Select
          label="Start from"
          description="Replaces your custom palette with a copy of this preset."
          data={PALETTES.map((p) => ({ value: p.id, label: p.label }))}
          value={base.id}
          allowDeselect={false}
          onChange={(id) => {
            const preset = PALETTES.find((p) => p.id === id);
            if (preset) onChange(copyOf(preset));
          }}
        />
        <ColorInput
          label="Accent color"
          description="Buttons, links and highlights. Text in this color is adjusted to stay readable."
          format="hex"
          value={accentDraft}
          onChange={(value) => {
            setAccentDraft(value);
            if (isHexColor(value)) patch({ accent: value.toLowerCase() });
          }}
          onBlur={() => setAccentDraft(resolved.accent)}
        />
        {tintField("Dark surface tint", "tintDark", "dark")}
        {tintField("Light surface tint", "tintLight", "light")}
      </div>
    </SectionPanel>
  );
}
