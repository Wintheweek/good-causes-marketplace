import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PwaManager } from "@/components/PwaManager";
import { registerAppServiceWorker } from "@/lib/pwa-registration";

vi.mock("@/lib/pwa-registration", () => ({ registerAppServiceWorker: vi.fn() }));
const registerMock = vi.mocked(registerAppServiceWorker);

describe("PWA update prompt", () => {
  beforeEach(() => registerMock.mockReset());

  it("offers a refresh and runs the update only when chosen", async () => {
    registerMock.mockResolvedValue(undefined);
    render(<PwaManager />);
    await waitFor(() => expect(registerMock).toHaveBeenCalledOnce());

    const onUpdate = registerMock.mock.calls[0]?.[0];
    expect(onUpdate).toEqual(expect.any(Function));
    const refresh = vi.fn();
    act(() => onUpdate?.(refresh));

    expect(await screen.findByText("Update available — refresh")).toBeInTheDocument();
    expect(refresh).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(refresh).toHaveBeenCalledOnce();
  });
});
