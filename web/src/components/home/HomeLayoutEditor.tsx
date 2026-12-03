import {
  type Announcements,
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ActionIcon, Button, Group, SegmentedControl } from "@mantine/core";
import {
  IconArrowDown,
  IconArrowUp,
  IconEyeOff,
  IconGripVertical,
  IconPlus,
} from "@tabler/icons-react";
import { isEqual } from "es-toolkit";
import { useState } from "react";
import { SectionPanel } from "@/components/ui";
import classes from "./HomeLayoutEditor.module.css";
import {
  HOME_SECTION_TITLES,
  resolveHomeLayout,
  type StoredHomeLayoutEntry,
  toRows,
} from "./homeLayout";

interface HomeLayoutEditorProps {
  /** The layout to start from, already resolved. */
  layout: readonly StoredHomeLayoutEntry[];
  /**
   * Called with the layout to store. An empty list means "the default":
   * storing nothing lets a user who never customised, or who reset, keep
   * following the default if it changes.
   */
  onSave: (layout: StoredHomeLayoutEntry[]) => void;
  onCancel: () => void;
}

// dnd-kit announces moves by id unless told otherwise; ids here are
// internal slugs, so say the section's name.
const nameOf = (id: string | number) =>
  HOME_SECTION_TITLES[id as StoredHomeLayoutEntry["id"]] ?? String(id);
const announcements: Announcements = {
  onDragStart: ({ active }) => `Picked up ${nameOf(active.id)}.`,
  onDragOver: ({ active, over }) =>
    over
      ? `${nameOf(active.id)} is over ${nameOf(over.id)}.`
      : `${nameOf(active.id)} is not over a section.`,
  onDragEnd: ({ active, over }) =>
    over
      ? `${nameOf(active.id)} was dropped at ${nameOf(over.id)}.`
      : `${nameOf(active.id)} was dropped.`,
  onDragCancel: ({ active }) => `Moving ${nameOf(active.id)} was cancelled.`,
};

const WIDTH_OPTIONS = [
  { label: "Full", value: "full" },
  { label: "Half", value: "half" },
];

/**
 * Arrange the Home sections: order, width and which are shown.
 *
 * Works on a draft; nothing is stored until Done. Sections can be dragged
 * by their handle, and every move is also available as a button so the
 * layout can be changed without a pointer.
 */
export function HomeLayoutEditor({
  layout,
  onSave,
  onCancel,
}: HomeLayoutEditorProps) {
  const [draft, setDraft] = useState<StoredHomeLayoutEntry[]>(() => [
    ...layout,
  ]);

  const shown = draft.filter((entry) => !entry.hidden);
  const hidden = draft.filter((entry) => entry.hidden);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // Shown sections keep their order; hidden ones trail, in no meaningful
  // order, so showing one again puts it at the end of the page.
  const setShown = (next: StoredHomeLayoutEntry[]) =>
    setDraft([...next, ...hidden]);

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= shown.length) return;
    setShown(arrayMove(shown, index, target));
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = shown.findIndex((entry) => entry.id === active.id);
    const to = shown.findIndex((entry) => entry.id === over.id);
    if (from < 0 || to < 0) return;
    setShown(arrayMove(shown, from, to));
  };

  const patch = (
    id: StoredHomeLayoutEntry["id"],
    change: Partial<StoredHomeLayoutEntry>,
  ) => {
    const next = draft.map((entry) =>
      entry.id === id ? { ...entry, ...change } : entry,
    );
    setDraft([
      ...next.filter((entry) => !entry.hidden && entry.id !== id),
      ...next.filter((entry) => entry.id === id),
      ...next.filter((entry) => entry.hidden && entry.id !== id),
    ]);
  };

  const setWidth = (
    id: StoredHomeLayoutEntry["id"],
    width: StoredHomeLayoutEntry["width"],
  ) =>
    setDraft(
      draft.map((entry) => (entry.id === id ? { ...entry, width } : entry)),
    );

  const save = () => onSave(isEqual(draft, resolveHomeLayout([])) ? [] : draft);

  const indexOf = (id: StoredHomeLayoutEntry["id"]) =>
    shown.findIndex((entry) => entry.id === id);

  return (
    <div>
      <Group justify="space-between" mb="md" gap="sm">
        <Button
          variant="default"
          onClick={() => setDraft(resolveHomeLayout([]))}
        >
          Reset to default
        </Button>
        <Group gap="sm">
          <Button variant="default" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={save}>Done</Button>
        </Group>
      </Group>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        accessibility={{ announcements }}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={shown.map((entry) => entry.id)}
          strategy={rectSortingStrategy}
        >
          <ul className={classes.rows} aria-label="Sections on Home">
            {toRows(shown).map((row) => (
              <li
                key={row.map((entry) => entry.id).join("+")}
                className={classes.row}
                data-columns={row.length}
              >
                {row.map((entry) => {
                  const index = indexOf(entry.id);
                  return (
                    <EditableSection
                      key={entry.id}
                      entry={entry}
                      isFirst={index === 0}
                      isLast={index === shown.length - 1}
                      onMove={(delta) => move(index, delta)}
                      onWidth={(width) => setWidth(entry.id, width)}
                      onHide={() => patch(entry.id, { hidden: true })}
                    />
                  );
                })}
              </li>
            ))}
          </ul>
        </SortableContext>
      </DndContext>

      {hidden.length > 0 && (
        <div className={classes.hidden}>
          <SectionPanel title="Hidden sections">
            <ul className={classes.hiddenList}>
              {hidden.map((entry) => (
                <li key={entry.id} className={classes.hiddenItem}>
                  <span>{HOME_SECTION_TITLES[entry.id]}</span>
                  <Button
                    variant="default"
                    leftSection={<IconPlus size={16} />}
                    aria-label={`Show ${HOME_SECTION_TITLES[entry.id]}`}
                    onClick={() => patch(entry.id, { hidden: false })}
                  >
                    Show
                  </Button>
                </li>
              ))}
            </ul>
          </SectionPanel>
        </div>
      )}
    </div>
  );
}

function EditableSection({
  entry,
  isFirst,
  isLast,
  onMove,
  onWidth,
  onHide,
}: {
  entry: StoredHomeLayoutEntry;
  isFirst: boolean;
  isLast: boolean;
  onMove: (delta: number) => void;
  onWidth: (width: StoredHomeLayoutEntry["width"]) => void;
  onHide: () => void;
}) {
  const title = HOME_SECTION_TITLES[entry.id];
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: entry.id });

  return (
    <div
      ref={setNodeRef}
      className={classes.item}
      data-dragging={isDragging}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 2 : undefined,
      }}
    >
      <div className={classes.header}>
        <ActionIcon
          variant="default"
          size={44}
          radius="md"
          className={classes.handle}
          aria-label={`Drag ${title} to reorder`}
          {...attributes}
          {...listeners}
        >
          <IconGripVertical size={18} />
        </ActionIcon>
        <h2 className={classes.title}>{title}</h2>
        <ActionIcon
          variant="default"
          size={44}
          radius="md"
          aria-label={`Move ${title} up`}
          disabled={isFirst}
          onClick={() => onMove(-1)}
        >
          <IconArrowUp size={18} />
        </ActionIcon>
        <ActionIcon
          variant="default"
          size={44}
          radius="md"
          aria-label={`Move ${title} down`}
          disabled={isLast}
          onClick={() => onMove(1)}
        >
          <IconArrowDown size={18} />
        </ActionIcon>
        <SegmentedControl
          aria-label={`Width of ${title}`}
          data={WIDTH_OPTIONS}
          value={entry.width}
          onChange={(value) => onWidth(value === "half" ? "half" : "full")}
        />
        <ActionIcon
          variant="default"
          size={44}
          radius="md"
          aria-label={`Hide ${title}`}
          onClick={onHide}
        >
          <IconEyeOff size={18} />
        </ActionIcon>
      </div>
      <div className={classes.placeholder} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
