// Syncs industry/sources.json into the database:
// - Inserts new sources with their configured enabled state.
// - Updates name, config, tier, owner_entity_id, interval_minutes, tags for existing sources.
// - Resets rss cursor when feedUrl changes so updated feeds are fetched immediately.
// - Pass --apply-enabled to also sync the enabled/health state from industry/sources.json.
// Usage: node --env-file-if-exists=.env scripts/sync-sources.ts [--apply-enabled]
import { readFileSync } from "node:fs";
import path from "node:path";
import { REPO_ROOT } from "@aihot/backend/config";
import { closeDb, sql } from "@aihot/backend/db";
import { assertSupportedConfig } from "@aihot/backend/sources/config-keys";

interface SeedSource {
  id: string;
  name: string;
  kind: "rss" | "web_list" | "json_list" | "x_search" | "mp_account" | "external";
  config: Record<string, unknown>;
  tier?: string;
  owner_entity_id?: string | null;
  participation_mode?: string;
  interval_minutes?: number;
  tags?: string[];
  site_fulltext?: boolean;
  syndicate_fulltext?: boolean;
  enabled?: boolean;
}

const applyEnabled = process.argv.includes("--apply-enabled");
const { sources } = JSON.parse(readFileSync(path.join(REPO_ROOT, "industry/sources.json"), "utf8")) as { sources: SeedSource[] };

let added = 0;
let updated = 0;

for (const s of sources) {
  assertSupportedConfig(s.kind, s.config);
  const tier = s.tier ?? "T2";
  const enabled = s.enabled ?? true;
  const [existing] = await sql<{ id: string; config: Record<string, unknown> }[]>`SELECT id, config FROM sources WHERE id = ${s.id}`;
  if (!existing) {
    await sql`
      INSERT INTO sources (id, name, kind, config, tier, first_party, owner_entity_id, participation_mode, interval_minutes, tags, site_fulltext, syndicate_fulltext, enabled, health, next_fetch_at)
      VALUES (${s.id}, ${s.name}, ${s.kind}, ${sql.json(s.config as never)}, ${tier}, ${tier === "T1"}, ${s.owner_entity_id ?? null},
              ${s.participation_mode ?? "editorial"}, ${s.interval_minutes ?? 60}, ${s.tags ?? []}, ${s.site_fulltext ?? false}, ${s.syndicate_fulltext ?? false},
              ${enabled}, ${enabled ? "unknown" : "paused"}, now())`;
    added += 1;
    continue;
  }
  const feedChanged = s.kind === "rss" && existing.config?.feedUrl !== s.config.feedUrl;
  await sql`
    UPDATE sources SET
      name = ${s.name},
      config = ${sql.json(s.config as never)},
      tier = ${tier},
      first_party = ${tier === "T1"},
      owner_entity_id = ${s.owner_entity_id ?? null},
      interval_minutes = ${s.interval_minutes ?? 60},
      tags = ${s.tags ?? []},
      cursor = CASE WHEN ${feedChanged} AND cursor IS NOT NULL THEN cursor - 'rss' ELSE cursor END,
      enabled = CASE WHEN ${applyEnabled} THEN ${enabled} ELSE enabled END,
      health = CASE
        WHEN ${applyEnabled} AND NOT ${enabled} THEN 'paused'
        WHEN ${applyEnabled} AND ${enabled} AND health = 'paused' THEN 'unknown'
        WHEN ${feedChanged} THEN 'unknown'
        ELSE health
      END,
      next_fetch_at = CASE WHEN ${feedChanged} OR (${applyEnabled} AND ${enabled}) THEN now() ELSE next_fetch_at END,
      updated_at = now()
    WHERE id = ${s.id}`;
  updated += 1;
}

console.log(`sources synced: ${added} added, ${updated} updated (applyEnabled=${applyEnabled})`);
await closeDb();
