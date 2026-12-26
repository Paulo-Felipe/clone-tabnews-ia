import { expect, test, vi } from "vitest";

test("tem uma variável não usada", () => {
  const naoUsada = 1;

  expect(true).toBe(true);
});

test("usa um mock", () => {
  const mock = vi.fn(() => 200);

  expect(mock()).toBe(200);
});

test("tem um expect que nunca é executado", () => {
  [].forEach((item) => {
    expect(item).toBe(1);
  });
});
