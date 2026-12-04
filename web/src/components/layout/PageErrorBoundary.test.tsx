import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders, screen, userEvent } from "@/test/utils";
import { PageErrorBoundary } from "./PageErrorBoundary";

function Broken({ message = "data.map is not a function" }): never {
  throw new Error(message);
}

describe("PageErrorBoundary", () => {
  beforeEach(() => {
    // React logs every caught render error; keep the test output readable.
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the page when nothing throws", () => {
    renderWithProviders(
      <PageErrorBoundary resetKey="/">
        <div>Page content</div>
      </PageErrorBoundary>,
    );

    expect(screen.getByText("Page content")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows a message in place of a page that throws, leaving its surroundings alone", () => {
    renderWithProviders(
      <div>
        <nav>Sidebar</nav>
        <PageErrorBoundary resetKey="/broken">
          <Broken />
        </PageErrorBoundary>
      </div>,
    );

    expect(screen.getByText("Sidebar")).toBeInTheDocument();
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("This page could not be displayed");
    expect(alert).toHaveTextContent("data.map is not a function");
  });

  it("renders the page again after Try again once it stops throwing", async () => {
    const user = userEvent.setup();
    let shouldThrow = true;
    function Flaky() {
      if (shouldThrow) throw new Error("first render fails");
      return <div>Recovered</div>;
    }

    renderWithProviders(
      <PageErrorBoundary resetKey="/flaky">
        <Flaky />
      </PageErrorBoundary>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();

    shouldThrow = false;
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(screen.getByText("Recovered")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("clears the error when the user navigates to another page", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [path, setPath] = useState("/broken");
      return (
        <>
          <button type="button" onClick={() => setPath("/home")}>
            Go home
          </button>
          <PageErrorBoundary resetKey={path}>
            {path === "/broken" ? <Broken /> : <div>Home page</div>}
          </PageErrorBoundary>
        </>
      );
    }

    renderWithProviders(<Harness />);
    expect(screen.getByRole("alert")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Go home" }));

    expect(screen.getByText("Home page")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
