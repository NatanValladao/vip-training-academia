import { render, screen } from "@testing-library/react";
import { App } from "../App";

test("renders VIP Training main landmark", () => {
  render(<App />);
  expect(screen.getByRole("main")).toBeInTheDocument();
});
