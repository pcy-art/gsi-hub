import { SITE } from "@aihot/site";
import { useState } from "react";
import { Form, Link, useNavigate, useSearchParams } from "react-router";
import type { Route } from "./+types/sources";
import type { AdminSources } from "@aihot/contracts/admin";
import { SELECTION } from "@aihot/industry/selection";
import { adminGet } from "../../lib/admin.server";
import { useAdminAction } from "../../features/admin/action";
import { num } from "../../features/admin/format";
import { HEALTH_LABEL, KIND_LABEL, MODE_LABEL } from "../../features/admin/labels";
import { AdminPage, Badge, Button, ButtonLink, Card, DataTable, Dot, FilterChips, healthTone, Input, Pager, Select, Stat, Time } from "../../features/admin/ui";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  return adminGet<AdminSources>(request, `/api/admin/sources${url.search}`);
}

export const meta: Route.MetaFunction = () => [{ title: `수집원 · ${SITE.name} 관리자` }];

export default function Sources({ loaderData }: Route.ComponentProps) {
  const { rows, totals, page, useLabels } = loaderData;
  const [sp] = useSearchParams();
  const navigate = useNavigate();
  const { run, pending } = useAdminAction();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const pick = (param: string, value: string) => {
    const next = new URLSearchParams(sp);
    if (value) next.set(param, value);
    else next.delete(param);
    next.delete("page");
    navigate(`?${next}`, { preventScrollReset: true });
  };

  const rowIds = rows.map((r) => r.id);
  const selectedInView = selectedIds.filter((id) => rowIds.includes(id));
  const allChecked = rowIds.length > 0 && selectedInView.length === rowIds.length;

  const toggleAll = () => {
    setSelectedIds(allChecked ? [] : rowIds);
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const batchToggle = async (enabled: boolean) => {
    if (!selectedInView.length) return;
    const res = await run<{ updated: number; total: number }>(
      "POST",
      "/api/admin/sources/batch-enabled",
      { ids: selectedInView, enabled, reason: `관리자 목록 일괄 ${enabled ? "활성화" : "일시중지"}` },
      { label: enabled ? "batch-enable" : "batch-pause", success: `${selectedInView.length}개 수집원 상태가 변경되었습니다` },
    );
    if (res) setSelectedIds([]);
  };

  return (
    <AdminPage
      title="수집원 관리"
      subtitle="LLM 처리량에 맞춰 단계(1단계 핵심 · 2단계 확장 · 3단계 심화)별로 수집원을 활성/비활성할 수 있습니다. 상세 페이지에서 수집 미리보기 및 수동 수집을 실행할 수 있습니다."
      actions={<ButtonLink to="/admin/sources/new" tone="primary">신규 수집원 등록</ButtonLink>}
    >
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat label="전체" value={num(totals.total)} />
        <Stat label="활성" value={num(totals.enabled)} tone="ok" />
        <Stat label="비활성(대기)" value={num(totals.paused)} />
        <Stat label="실패" value={num(totals.failing)} tone={totals.failing ? "bad" : "ok"} />
        <Stat label="불안정" value={num(totals.degraded)} tone={totals.degraded ? "warn" : undefined} />
      </div>
      <Card pad={false}>
        <div className="flex flex-col gap-3 border-b border-line p-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <Form method="get" className="flex w-full max-w-md gap-2" preventScrollReset>
              {["kind", "health", "mode", "tier", "tag", "enabled", "use"].map((k) => sp.get(k) && <input key={k} type="hidden" name={k} value={sp.get(k)!} />)}
              <Input name="q" defaultValue={sp.get("q") ?? ""} placeholder="이름, ID, 태그 또는 URL 주소" aria-label="수집원 검색" />
            </Form>
            <div className="flex flex-wrap items-center gap-2.5">
              <FilterChips param="enabled" options={[{ value: "", label: "전체" }, { value: "true", label: "활성" }, { value: "false", label: "비활성(대기)" }]} />
              <FilterChips
                param="tag"
                options={[
                  { value: "", label: "전체 단계" },
                  { value: "단계:1-핵심", label: "1단계 핵심" },
                  { value: "단계:2-확장", label: "2단계 확장" },
                  { value: "단계:3-심화", label: "3단계 심화" },
                ]}
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <FilterChips param="health" options={[{ value: "", label: "상태 전체" }, { value: "failing", label: "실패" }, { value: "degraded", label: "불안정" }, { value: "paused", label: "일시중지" }]} />
              <Select aria-label="등급" className="!w-auto" value={sp.get("tier") ?? ""} onChange={(e) => pick("tier", e.target.value)}>
                <option value="">전체 등급</option>
                <option value="T1">T1 (1차 당국)</option>
                <option value="T1_5">T1.5 (싱크탱크/CTI)</option>
                <option value="T2">T2 (언론/OSINT)</option>
              </Select>
              <Select aria-label="유형" className="!w-auto" value={sp.get("kind") ?? ""} onChange={(e) => pick("kind", e.target.value)}>
                <option value="">전체 유형</option>
                {Object.entries(KIND_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </Select>
              {Object.keys(useLabels).length > 0 && (
                <Select aria-label="용도" className="!w-auto" value={sp.get("use") ?? ""} onChange={(e) => pick("use", e.target.value)}>
                  <option value="">전체 용도</option>
                  {Object.entries(useLabels).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </Select>
              )}
            </div>
            {selectedInView.length > 0 && (
              <div className="flex items-center gap-2 rounded-control bg-accent-soft px-3 py-1.5 text-[12.5px]">
                <span className="font-medium text-accent">{selectedInView.length}개 선택됨</span>
                <Button tone="primary" busy={pending === "batch-enable"} onClick={() => batchToggle(true)}>
                  선택 일괄 활성화
                </Button>
                <Button tone="danger" busy={pending === "batch-pause"} onClick={() => batchToggle(false)}>
                  선택 일괄 일시중지
                </Button>
              </div>
            )}
          </div>
        </div>
        <DataTable
          rows={rows}
          rowKey={(r) => r.id}
          onRowClick={(r) => navigate(`/admin/sources/${encodeURIComponent(r.id)}`)}
          columns={[
            {
              key: "select",
              label: (
                <input
                  type="checkbox"
                  aria-label="전체 선택"
                  checked={allChecked}
                  onChange={toggleAll}
                  className="size-4 cursor-pointer accent-accent"
                />
              ),
              render: (r) => (
                <input
                  type="checkbox"
                  aria-label={`${r.name} 선택`}
                  checked={selectedInView.includes(r.id)}
                  onChange={() => toggleOne(r.id)}
                  onClick={(e) => e.stopPropagation()}
                  className="size-4 cursor-pointer accent-accent"
                />
              ),
            },
            {
              key: "name",
              label: "수집원",
              render: (r) => (
                <div className="min-w-[220px]">
                  <Link to={`/admin/sources/${encodeURIComponent(r.id)}`} className="font-medium text-ink hover:text-accent" onClick={(e) => e.stopPropagation()}>
                    {r.name}
                  </Link>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1 font-mono text-[11.5px] text-ink-4">
                    <span>{r.id}</span>
                    {r.tags.slice(0, 3).map((t) => (
                      <Badge key={t} tone={t.startsWith("단계:1") ? "ok" : t.startsWith("단계:2") ? "info" : "muted"}>
                        {t}
                      </Badge>
                    ))}
                  </div>
                  {r.health === "failing" && r.last_error && <div className="mt-1 line-clamp-1 text-[12px] text-hot">{r.last_error}</div>}
                </div>
              ),
            },
            { key: "kind", label: "유형", render: (r) => <Badge>{KIND_LABEL[r.kind] ?? r.kind}</Badge> },
            {
              key: "mode",
              label: "파이프라인",
              render: (r) => (
                <div className="flex flex-wrap gap-1">
                  <Badge tone={r.participation_mode === "editorial" ? "accent" : "muted"}>{MODE_LABEL[r.participation_mode] ?? r.participation_mode}</Badge>
                  {r.uses.map((u) => <Badge key={u} tone="info">{useLabels[u] ?? u}</Badge>)}
                  <Badge tone="info">{r.tier.replace("_", ".")}</Badge>
                  {r.selection_class && <Badge tone="muted">{SELECTION.classes[r.selection_class]?.label ?? r.selection_class}</Badge>}
                  {r.first_party && <Badge tone="ok">1차 출처</Badge>}
                </div>
              ),
            },
            {
              key: "health",
              label: "상태",
              render: (r) => (
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Dot tone={r.enabled ? healthTone(r.health) : "muted"} />
                  {r.enabled ? HEALTH_LABEL[r.health] ?? r.health : "일시중지됨"}
                  {r.fail_count > 0 && <span className="num text-[11.5px] text-ink-4">×{r.fail_count}</span>}
                </span>
              ),
            },
            { key: "ok", label: "최근 성공", render: (r) => <Time at={r.last_ok_at} /> },
            { key: "interval", label: "주기", align: "right", render: (r) => `${r.interval_minutes}분` },
            { key: "items", label: "7일 수집건", align: "right", render: (r) => num(r.items_7d) },
            { key: "sel", label: "30일 엄선건", align: "right", render: (r) => num(r.selected_30d) },
            {
              key: "toggle",
              label: "제어",
              align: "right",
              render: (r) => (
                <Button
                  tone={r.enabled ? "danger" : "primary"}
                  busy={pending === `toggle:${r.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    void run(
                      "PATCH",
                      `/api/admin/sources/${encodeURIComponent(r.id)}`,
                      { patch: { enabled: !r.enabled }, version: r.updated_at, reason: `목록에서 ${r.enabled ? "일시중지" : "활성화"}` },
                      { label: `toggle:${r.id}`, success: `${r.name} ${r.enabled ? "일시중지됨" : "활성화됨"}` },
                    );
                  }}
                >
                  {r.enabled ? "일시중지" : "활성화"}
                </Button>
              ),
            },
          ]}
        />
      </Card>
      <Pager page={page} hasMore={rows.length === 100} />
    </AdminPage>
  );
}
