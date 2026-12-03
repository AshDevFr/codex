import { describe, expect, it } from "vitest";
import { renderWithProviders, screen, within } from "@/test/utils";
import { DetailHero } from "./DetailHero";

const base = {
  title: "Vinland Saga",
  cover: <img src="/cover.png" alt="Vinland Saga" />,
  stats: [
    { label: "Books", value: "27" },
    { label: "Read", value: "3" },
  ],
};

describe("DetailHero", () => {
  it("is a panel named by the page heading", () => {
    renderWithProviders(<DetailHero {...base} />);
    const heading = screen.getByRole("heading", {
      level: 1,
      name: "Vinland Saga",
    });
    expect(
      screen.getByRole("region", { name: "Vinland Saga" }),
    ).toContainElement(heading);
  });

  it("shows each figure as a labelled tile", () => {
    renderWithProviders(<DetailHero {...base} />);
    const terms = screen.getAllByRole("term").map((t) => t.textContent);
    expect(terms).toEqual(["Books", "Read"]);
    expect(screen.getByText("27")).toBeInTheDocument();
  });

  it("renders no tile list when there are no figures", () => {
    renderWithProviders(<DetailHero {...base} stats={[]} />);
    expect(screen.queryByRole("term")).not.toBeInTheDocument();
  });

  it("shows progress as a named bar with its caption and percentage", () => {
    renderWithProviders(
      <DetailHero
        {...base}
        progress={{ percent: 11, label: "3 of 27 books read" }}
      />,
    );
    const bar = screen.getByRole("progressbar", {
      name: "3 of 27 books read",
    });
    expect(bar).toHaveAttribute("aria-valuenow", "11");
    expect(screen.getByText("11%")).toBeInTheDocument();
  });

  it("omits the progress bar when progress is unknown", () => {
    renderWithProviders(<DetailHero {...base} />);
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("places meta, actions and extra content inside the panel", () => {
    renderWithProviders(
      <DetailHero
        {...base}
        meta={<span>in Manga</span>}
        actions={<button type="button">Read</button>}
      >
        <p>extra block</p>
      </DetailHero>,
    );
    const panel = within(screen.getByRole("region", { name: "Vinland Saga" }));
    expect(panel.getByText("in Manga")).toBeInTheDocument();
    expect(panel.getByRole("button", { name: "Read" })).toBeInTheDocument();
    expect(panel.getByText("extra block")).toBeInTheDocument();
  });
});
