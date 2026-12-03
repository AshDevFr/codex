type PaginationControl = "first" | "previous" | "next" | "last";

const LABELS: Record<PaginationControl, string> = {
  first: "First page",
  previous: "Previous page",
  next: "Next page",
  last: "Last page",
};

/**
 * Accessible names for the arrow controls of Mantine's `Pagination`, which
 * are icon-only and unnamed by default. Pass as `getControlProps`.
 */
export function paginationControlLabels(control: PaginationControl): {
  "aria-label": string;
} {
  return { "aria-label": LABELS[control] };
}
