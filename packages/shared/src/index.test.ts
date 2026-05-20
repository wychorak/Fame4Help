import assert from "node:assert/strict";
import { rankForFollowers, reachRanks } from "./index.js";

assert.equal(rankForFollowers(0).key, "r0_1k");
assert.equal(rankForFollowers(68000).key, "r30k_75k");
assert.equal(rankForFollowers(6_200_000).key, "r5m_plus");

const mins = reachRanks.map((rank) => rank.minFollowers);
assert.deepEqual(mins, [...mins].sort((a, b) => a - b));

console.log("Shared rank tests passed.");
