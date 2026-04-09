import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SubmitSightingForm } from "./SubmitSightingForm";

describe("SubmitSightingForm", () => {
  it("renders all form fields", () => {
    render(<SubmitSightingForm campusId="c1" />);

    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/latitude/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/longitude/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/approximate area/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/photos/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /report sighting/i })).toBeInTheDocument();
  });

  it("shows validation errors on submit with invalid data", async () => {
    const user = userEvent.setup();
    render(<SubmitSightingForm campusId="c1" />);

    // Type a short title
    await user.type(screen.getByLabelText(/title/i), "Hi");

    // Submit the form
    fireEvent.submit(screen.getByRole("button", { name: /report sighting/i }).closest("form")!);

    // Wait for validation errors to appear
    await waitFor(() => {
      const errorElements = screen.getAllByRole("paragraph").filter(
        (el) => el.classList.contains("text-red-400"),
      );
      expect(errorElements.length).toBeGreaterThan(0);
    });
  });

  it("shows error for more than 3 images", async () => {
    const user = userEvent.setup();
    render(<SubmitSightingForm campusId="c1" />);

    const input = screen.getByLabelText(/photos/i);
    const files = Array.from({ length: 4 }, (_, i) =>
      new File(["x"], `photo${i}.jpg`, { type: "image/jpeg" }),
    );

    await user.upload(input, files);
    expect(screen.getByText(/maximum 3 images/i)).toBeInTheDocument();
  });
});
