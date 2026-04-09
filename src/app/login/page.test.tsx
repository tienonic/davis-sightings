import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import LoginPage from "./page";

describe("Login page", () => {
  it("renders a Google sign-in button", () => {
    render(<LoginPage />);
    const button = screen.getByRole("button", { name: /google/i });
    expect(button).toBeInTheDocument();
  });

  it("shows the app name", () => {
    render(<LoginPage />);
    expect(screen.getByText(/davis sightings/i)).toBeInTheDocument();
  });
});
