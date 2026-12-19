import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, change } from "./model.ts";
test("price is derived from the catalogue", () =>
  assert.equal(
    change(initial(), { type: "buy", annual: true, plan: 2, price: 1 }).log[0]
      .amount,
    4490,
  ));
test("reject invalid and repeated plans", () => {
  for (const plan of [1, -1, 3, "0"])
    assert.equal(change(initial(), { type: "buy", plan, annual: false }), null);
});
test("renewal can be restored", () =>
  assert.equal(
    change(change(initial(), { type: "cancel" }), { type: "cancel" }).ending,
    false,
  ));
