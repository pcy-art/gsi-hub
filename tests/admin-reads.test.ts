// The source list shows each source's health and why it fails, failing sources first.
import "./setup.ts";
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { closeDb, sql } from "@aihot/backend/db";
import { batchSetSourcesEnabled, listSources } from "@aihot/backend/admin/sources";

after(closeDb);

test("the source list shows health and the failure reason, failing sources first", async () => {
  await sql`INSERT INTO sources (id, name, kind, tier, tags, health, fail_count, last_error) VALUES
    ('list-ok', 'List A', 'rss', 'T1', ARRAY['단계:1-핵심'], 'ok', 0, NULL),
    ('list-failing', 'List B', 'rss', 'T2', ARRAY['단계:2-확장'], 'failing', 6, 'HTTP 503')`;
  const { rows, totals } = await listSources({ q: "List" });
  assert.deepEqual(rows.map(({ id, health, fail_count, last_error }) => ({ id, health, fail_count, last_error })), [
    { id: "list-failing", health: "failing", fail_count: 6, last_error: "HTTP 503" },
    { id: "list-ok", health: "ok", fail_count: 0, last_error: null },
  ]);
  assert.equal(totals.failing, 1);

  const byTier = await listSources({ q: "List", tier: "T1" });
  assert.deepEqual(byTier.rows.map((r) => r.id), ["list-ok"]);

  const byTag = await listSources({ q: "List", tag: "단계:2-확장" });
  assert.deepEqual(byTag.rows.map((r) => r.id), ["list-failing"]);

  const paused = await batchSetSourcesEnabled({ ids: ["list-ok", "list-failing"], enabled: false, reason: "test pause" }, "admin:test");
  assert.equal(paused.updated, 2);
  const pausedRows = await listSources({ q: "List", enabled: "false" });
  assert.equal(pausedRows.rows.length, 2);
  assert.ok(pausedRows.rows.every((r) => !r.enabled && r.health === "paused"));

  const resumed = await batchSetSourcesEnabled({ ids: ["list-ok"], enabled: true, reason: "test resume" }, "admin:test");
  assert.equal(resumed.updated, 1);
  const [okAfter] = await sql`SELECT enabled, health FROM sources WHERE id = 'list-ok'`;
  assert.deepEqual(okAfter, { enabled: true, health: "unknown" });
});
