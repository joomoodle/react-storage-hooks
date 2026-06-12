import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useLocalStorage } from "./useLocalStorage";

describe("useLocalStorage", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("returns initial value when key does not exist", () => {
    const { result } = renderHook(() => useLocalStorage("test-key", "default"));
    expect(result.current[0]).toBe("default");
  });

  it("persists value to localStorage", () => {
    const { result } = renderHook(() => useLocalStorage("test-key", "default"));
    act(() => result.current[1]("hello"));
    expect(localStorage.getItem("test-key")).toBe('"hello"');
    expect(result.current[0]).toBe("hello");
  });

  it("reads existing value from localStorage on mount", () => {
    localStorage.setItem("test-key", JSON.stringify("existing"));
    const { result } = renderHook(() => useLocalStorage("test-key", "default"));
    expect(result.current[0]).toBe("existing");
  });

  it("supports functional updates", () => {
    const { result } = renderHook(() => useLocalStorage("counter", 0));
    act(() => result.current[1]((prev) => prev + 1));
    expect(result.current[0]).toBe(1);
  });

  it("removes value and resets to initial", () => {
    const { result } = renderHook(() => useLocalStorage("test-key", "default"));
    act(() => result.current[1]("hello"));
    act(() => result.current[2]());
    expect(result.current[0]).toBe("default");
    expect(localStorage.getItem("test-key")).toBeNull();
  });

  it("works with objects", () => {
    const { result } = renderHook(() =>
      useLocalStorage("user", { name: "Juan", age: 30 })
    );
    act(() => result.current[1]({ name: "Pedro", age: 25 }));
    expect(result.current[0]).toEqual({ name: "Pedro", age: 25 });
  });

  it("works with arrays", () => {
    const { result } = renderHook(() => useLocalStorage("items", [] as string[]));
    act(() => result.current[1](["a", "b", "c"]));
    expect(result.current[0]).toEqual(["a", "b", "c"]);
  });

  it("supports custom serialize/deserialize", () => {
    const { result } = renderHook(() =>
      useLocalStorage("date", new Date("2024-01-01"), {
        serialize: (d) => d.toISOString(),
        deserialize: (s) => new Date(s),
      })
    );
    act(() => result.current[1](new Date("2025-06-11")));
    expect(result.current[0].getFullYear()).toBe(2025);
  });

  it("handles corrupted localStorage data gracefully", () => {
    localStorage.setItem("bad-key", "not-valid-json{{{");
    const { result } = renderHook(() => useLocalStorage("bad-key", "fallback"));
    expect(result.current[0]).toBe("fallback");
  });
});
