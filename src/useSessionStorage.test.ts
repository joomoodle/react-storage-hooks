import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useSessionStorage } from "./useSessionStorage";

describe("useSessionStorage", () => {
  afterEach(() => {
    sessionStorage.clear();
  });

  it("returns initial value when key does not exist", () => {
    const { result } = renderHook(() => useSessionStorage("test-key", 42));
    expect(result.current[0]).toBe(42);
  });

  it("persists value to sessionStorage", () => {
    const { result } = renderHook(() => useSessionStorage("test-key", 0));
    act(() => result.current[1](99));
    expect(sessionStorage.getItem("test-key")).toBe("99");
    expect(result.current[0]).toBe(99);
  });

  it("reads existing value from sessionStorage on mount", () => {
    sessionStorage.setItem("test-key", JSON.stringify(true));
    const { result } = renderHook(() => useSessionStorage("test-key", false));
    expect(result.current[0]).toBe(true);
  });

  it("supports functional updates", () => {
    const { result } = renderHook(() => useSessionStorage("counter", 10));
    act(() => result.current[1]((prev) => prev + 5));
    expect(result.current[0]).toBe(15);
  });

  it("removes value and resets to initial", () => {
    const { result } = renderHook(() => useSessionStorage("test-key", "init"));
    act(() => result.current[1]("changed"));
    act(() => result.current[2]());
    expect(result.current[0]).toBe("init");
    expect(sessionStorage.getItem("test-key")).toBeNull();
  });
});
