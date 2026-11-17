"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import clsx from "clsx"
import { Menu, X, Search, Plus, Pencil, Trash2, Save, ChevronDown, Maximize2, Check } from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"

/* ========= Types from backend ========= */
type AdminFieldSpec = {
    name: string
    label?: string
    type?: string
    required?: boolean
    primary?: boolean
    readOnly?: boolean
    longStringFeature?: boolean
    hidden?: boolean
    enumOptions?: string[]
    min?: number
    max?: number
}

type AdminEntityDTO = {
    className: string
    apiPrefix: string
    parameters: Record<string, unknown>
    fields?: AdminFieldSpec[]
}

type AdminEntityResolved = {
    id: string
    label: string
    apiPrefix: string
    parameters: Record<string, unknown>
    fields: AdminFieldSpec[]
    idField: string | null
}

/* ========= Layout ========= */
const NAV_H = 56

/* ========= API ========= */
const API_BASE_URL: string =
    (process.env.NEXT_PUBLIC_API_BASE_URL as string | undefined) || "http://localhost:9999"

const ABS = (path: string) =>
    `${API_BASE_URL.replace(/\/+$/, "")}${path.startsWith("/") ? path : "/" + path}`

const API = {
    entities: ABS("/api/v1/admin/get-entities"),
}

function getToken() {
    if (typeof window === "undefined") return null
    return localStorage.getItem("auth_token")
}

async function api<T>(input: string, init?: RequestInit): Promise<T> {
    const token = getToken()
    const method = (init?.method || "GET").toUpperCase()

    const headers: Record<string, string> = {
        ...(init?.headers as Record<string, string>),
    }
    // Не ставимо Content-Type для звичайного GET без body
    if (!(method === "GET" && !init?.body)) headers["Content-Type"] = "application/json"
    if (token) headers["Authorization"] = `Bearer ${token}`

    const res = await fetch(input, {
        ...init,
        headers,
        credentials: "include", // <- важливо для cookie
        mode: "cors",
        cache: "no-store",
    })

    if (!res.ok) {
        const txt = await res.text().catch(() => "")
        throw new Error(txt || `HTTP ${res.status}`)
    }
    if (res.status === 204) return undefined as unknown as T
    try {
        return (await res.json()) as T
    } catch {
        return undefined as unknown as T
    }
}

/* ========= Helpers ========= */
function labelFromClassName(full: string): string {
    const last = full?.split(".").pop() || full || "Entity"
    if (last === "ShopProduct") return "Shop products"
    if (last === "ShopOrder") return "Shop orders"
    if (last === "User") return "Users"
    return last
}
function normalizeType(t?: string): "string" | "text" | "number" | "boolean" | "json" | "enum" | "unknown" {
    const x = (t || "").toLowerCase()
    if (x === "string") return "string"
    if (x === "text" || x === "textarea") return "text"
    if (x === "number" || x === "int" || x === "integer" || x === "long" || x === "double") return "number"
    if (x === "bool" || x === "boolean") return "boolean"
    if (x === "json" || x === "object" || x === "map") return "json"
    if (x === "enum" || x === "select") return "enum"
    return "unknown"
}
function resolveIdField(fields?: AdminFieldSpec[] | null): string | null {
    const list = fields ?? []
    const byPrimary = list.find((f) => f.primary)
    if (byPrimary?.name) return byPrimary.name
    const byName = list.find((f) => f.name?.toLowerCase() === "id")
    return byName?.name ?? null
}
function resolveEntity(dto: AdminEntityDTO): AdminEntityResolved {
    const fields = dto.fields ?? []
    return {
        id: dto.apiPrefix,
        label: labelFromClassName(dto.className),
        apiPrefix: dto.apiPrefix,
        parameters: dto.parameters ?? {},
        fields,
        idField: resolveIdField(fields),
    }
}
function findAllUrl(apiPrefix: string): string {
    const p = apiPrefix.endsWith("/") ? apiPrefix.slice(0, -1) : apiPrefix
    return ABS(`${p}/findAll`)
}
function findByIdUrl(apiPrefix: string, id: string): string {
    const p = apiPrefix.endsWith("/") ? apiPrefix.slice(0, -1) : apiPrefix
    return ABS(`${p}/findById/${encodeURIComponent(id)}`)
}
function createUrl(apiPrefix: string): string {
    const p = apiPrefix.endsWith("/") ? apiPrefix.slice(0, -1) : apiPrefix
    return ABS(`${p}/create`)
}
function updateUrl(apiPrefix: string): string {
    const p = apiPrefix.endsWith("/") ? apiPrefix.slice(0, -1) : apiPrefix
    return ABS(`${p}/update`)
}
function deleteByIdUrl(apiPrefix: string, id: string): string {
    const p = apiPrefix.endsWith("/") ? apiPrefix.slice(0, -1) : apiPrefix
    return ABS(`${p}/deleteById/${encodeURIComponent(id)}`)
}
function toCellString(v: unknown): string {
    if (v === null || v === undefined) return "—"
    if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") return String(v)
    try {
        return JSON.stringify(v)
    } catch {
        return String(v)
    }
}
function getRowIdFromFields(row: Record<string, unknown>, idField: string | null): string | null {
    if (!row || typeof row !== "object") return null
    if (idField && row[idField] != null) return String(row[idField])
    if (row.id != null) return String(row.id)
    return null
}
function stableStringify(o: unknown): string {
    const seen = new WeakSet()
    return JSON.stringify(o, function (k, v) {
        if (v && typeof v === "object") {
            if (seen.has(v)) return
            seen.add(v)
            const sorted: unknown = Array.isArray(v) ? v.slice() : Object.keys(v).sort().reduce((a, key) => (a[key] = v[key], a), {} as Record<string, unknown>)
            return sorted
        }
        return v
    })
}

/* ========= Layout ========= */
const SIDEBAR_WIDTH_CLASS = "w-[85vw] max-w-[320px] sm:w-72 sm:max-w-none" // 85vw with max 320px on mobile, 18rem on larger screens
const SIDEBAR_MOBILE_MEDIA = "(max-width: 639px)" // Tailwind `sm` breakpoint

function closeSidebarOnMobile(setSidebarOpen: (open: boolean) => void) {
    if (typeof window !== "undefined" && window.matchMedia(SIDEBAR_MOBILE_MEDIA).matches) {
        setSidebarOpen(false)
    }
}

/* ========= Page ========= */
export default function AdminPage() {
    const t = useTranslation()
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const containerRef = useRef<HTMLDivElement | null>(null)
    const [containerH, setContainerH] = useState<number | null>(null)

    useEffect(() => {
        const calc = () => {
            if (!containerRef.current) return
            const top = containerRef.current.getBoundingClientRect().top
            const h = Math.max(360, window.innerHeight - (top + Math.max(0, top - NAV_H)))
            setContainerH(h)
        }
        calc()
        window.addEventListener("resize", calc)
        window.addEventListener("orientationchange", calc)
        return () => {
            window.removeEventListener("resize", calc)
            window.removeEventListener("orientationchange", calc)
        }
    }, [])

    /* ========= Entities ========= */
    const [entities, setEntities] = useState<AdminEntityResolved[]>([])
    const [entitiesLoading, setEntitiesLoading] = useState(false)
    const [entitiesError, setEntitiesError] = useState<string | null>(null)
    const [entitiesSearch, setEntitiesSearch] = useState("")

    const loadEntities = useCallback(async () => {
        setEntitiesLoading(true)
        setEntitiesError(null)
        try {
            const data = await api<AdminEntityDTO[]>(API.entities)
            setEntities((data ?? []).map(resolveEntity))
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : t.profile.errorLoadingSubscription
            setEntitiesError(errorMessage)
        } finally {
            setEntitiesLoading(false)
        }
    }, [])
    useEffect(() => {
        void loadEntities()
    }, [loadEntities])

    const filteredEntities = useMemo(() => {
        const q = entitiesSearch.trim().toLowerCase()
        if (!q) return entities
        return entities.filter(
            (e) =>
                e.label.toLowerCase().includes(q) ||
                e.apiPrefix.toLowerCase().includes(q) ||
                e.id.toLowerCase().includes(q)
        )
    }, [entities, entitiesSearch])

    /* ========= Selected entity & rows ========= */
    const [activeEntityId, setActiveEntityId] = useState<string | null>(null)
    const activeEntity = useMemo(
        () => entities.find((e) => e.id === activeEntityId) || null,
        [entities, activeEntityId]
    )

    const [rows, setRows] = useState<Record<string, unknown>[]>([])
    const [rowsLoading, setRowsLoading] = useState(false)
    const [rowsError, setRowsError] = useState<string | null>(null)
    const [rowsSearch, setRowsSearch] = useState("")
    const [selectedRowIdx, setSelectedRowIdx] = useState<number | null>(null)

    const loadRows = useCallback(async (entity: AdminEntityResolved) => {
        setRowsLoading(true)
        setRowsError(null)
        try {
            const data = await api<unknown[]>(findAllUrl(entity.apiPrefix))
            setRows(Array.isArray(data) ? data as Record<string, unknown>[] : [])
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : t.profile.errorLoadingSubscription
            setRowsError(errorMessage)
            setRows([])
        } finally {
            setRowsLoading(false)
        }
    }, [])

    useEffect(() => {
        if (!activeEntity) {
            setRows([])
            setRowsError(null)
            setRowsLoading(false)
            setSelectedRowIdx(null)
            resetDetail()
            return
        }
        void loadRows(activeEntity)
    }, [activeEntity, loadRows])

    const columnDefs = useMemo(() => {
        const defs: { key: string; label: string; wide: boolean }[] = []
        const hidden = new Set<string>(["id"])
        if (activeEntity?.idField) hidden.add(activeEntity.idField)
        for (const f of activeEntity?.fields ?? []) {
            if (hidden.has(f.name)) continue
            const lbl = f.label || f.name
            const wide = /system\s*message|parameters/i.test(lbl)
            defs.push({ key: f.name, label: lbl, wide })
        }
        const known = new Set(defs.map((d) => d.key))
        for (const r of rows) {
            if (r && typeof r === "object") {
                for (const k of Object.keys(r)) {
                    if (!hidden.has(k) && !known.has(k)) {
                        defs.push({ key: k, label: k, wide: false })
                        known.add(k)
                    }
                }
            }
        }
        return defs
    }, [activeEntity?.fields, activeEntity?.idField, rows])

    const filteredRows = useMemo(() => {
        const q = rowsSearch.trim().toLowerCase()
        if (!q) return rows
        const keys = columnDefs.map((d) => d.key)
        return rows.filter((r) => {
            const text = keys.map((k) => toCellString(r?.[k])).join(" ").toLowerCase()
            return text.includes(q)
        })
    }, [rows, rowsSearch, columnDefs])

    /* ========= Detail (auto-generated) ========= */
    const [detailOpen, setDetailOpen] = useState(false)
    const [detailLoading, setDetailLoading] = useState(false)
    const [editing, setEditing] = useState(false)
    const [createMode, setCreateMode] = useState(false)
    const [detailObj, setDetailObj] = useState<Record<string, unknown> | null>(null)

    const [rawMap, setRawMap] = useState<Record<string, string>>({})
    const [fieldErr, setFieldErr] = useState<Record<string, string | null>>({})
    const [, setTouched] = useState<Record<string, boolean>>({})

    const [detailRatio, setDetailRatio] = useState(0.5)
    const gridRef = useRef<HTMLDivElement | null>(null)

    const [expandDialog, setExpandDialog] = useState<{ title: string; value: string; type: "json" | "text"; readonly: boolean; fieldName: string } | null>(null)

    const baselineRef = useRef<string | null>(null)
    const isDirty = useMemo(() => {
        if (!detailObj) return false
        try {
            return baselineRef.current !== stableStringify(detailObj)
        } catch {
            return true
        }
    }, [detailObj])
    function setBaselineFrom(obj: Record<string, unknown> | null) {
        baselineRef.current = obj ? stableStringify(obj) : null
    }
    function resetDetail() {
        setDetailOpen(false)
        setDetailLoading(false)
        setEditing(false)
        setCreateMode(false)
        setDetailObj(null)
        setRawMap({})
        setFieldErr({})
        setTouched({})
        baselineRef.current = null
    }

    function buildEmptyFromFields(fields: AdminFieldSpec[]): Record<string, unknown> {
        const out: Record<string, unknown> = {}
        for (const f of fields) {
            if (f.primary) continue
            const t = normalizeType(f.type)
            if (t === "boolean") out[f.name] = false
            else if (t === "number") out[f.name] = f.min ?? 0
            else if (t === "json") out[f.name] = {}
            else if (t === "enum") out[f.name] = f.enumOptions?.[0] ?? ""
            else out[f.name] = ""
        }
        return out
    }

    const openDetail = async (row: Record<string, unknown>, edit: boolean) => {
        if (!activeEntity) return
        const id = getRowIdFromFields(row, activeEntity.idField)

        setDetailObj(row ?? {})
        setEditing(edit)
        setCreateMode(false)
        setDetailOpen(true)
        setFieldErr({})
        setTouched({})
        setRawMap({})
        setBaselineFrom(row ?? {})

        if (id) {
            try {
                setDetailLoading(true)
                const dto = await api<Record<string, unknown>>(findByIdUrl(activeEntity.apiPrefix, id))
                setDetailObj(dto ?? {})
                const raw: Record<string, string> = {}
                for (const f of activeEntity.fields ?? []) {
                    if (normalizeType(f.type) === "json") {
                        raw[f.name] = dto && dto[f.name] != null ? JSON.stringify(dto[f.name], null, 2) : "{}"
                    }
                }
                setRawMap(raw)
                setBaselineFrom(dto ?? {})
            } catch {
            } finally {
                setDetailLoading(false)
            }
        }
    }

    const onRowClick = (row: Record<string, unknown>, idx: number) => {
        setSelectedRowIdx(idx)
        void openDetail(row, false)
    }
    const onRowDoubleClick = (row: Record<string, unknown>, idx: number) => {
        setSelectedRowIdx(idx)
        void openDetail(row, true)
    }

    const onCreate = () => {
        if (!activeEntity) return
        const empty = buildEmptyFromFields(activeEntity.fields ?? [])
        setDetailObj(empty)
        const raw: Record<string, string> = {}
        for (const f of activeEntity.fields ?? []) {
            if (normalizeType(f.type) === "json") raw[f.name] = "{}"
        }
        setRawMap(raw)
        setFieldErr({})
        setTouched({})
        setSelectedRowIdx(null)
        setCreateMode(true)
        setEditing(true)
        setDetailOpen(true)
        setBaselineFrom(empty)
    }

    function validateField(f: AdminFieldSpec, draft: Record<string, unknown>, draftRaw: Record<string, string>): string | null {
        if (f.primary) return null
        const fieldType = normalizeType(f.type)
        const v = draft[f.name]
        if (fieldType === "json" && draftRaw[f.name] != null) {
            try {
                JSON.parse(draftRaw[f.name])
            } catch {
                return t.common.error
            }
        }
        if (f.required) {
            if (fieldType === "string" || fieldType === "text" || fieldType === "enum") {
                if (v == null || String(v).trim() === "") return t.common.requiredFields
            } else if (fieldType === "number") {
                const n = Number(v)
                if (isNaN(n)) return t.common.requiredFields
                if (f.min != null && n < f.min) return `Min ${f.min}`
            }
        }
        return null
    }
    function validateAll(): boolean {
        if (!activeEntity || !detailObj) return false
        const errs: Record<string, string | null> = {}
        for (const f of activeEntity.fields ?? []) {
            const err = validateField(f, detailObj, rawMap)
            if (err) errs[f.name] = err
        }
        setFieldErr(errs)
        return Object.values(errs).every((x) => !x)
    }
    function buildPayload(): Record<string, unknown> {
        if (!activeEntity || !detailObj) return {}
        const out: Record<string, unknown> = { ...detailObj }
        for (const f of activeEntity.fields ?? []) {
            if (normalizeType(f.type) === "json" && rawMap[f.name] != null) {
                try {
                    out[f.name] = JSON.parse(rawMap[f.name] || "{}")
                } catch {}
            }
        }
        return out
    }

    const [saving, setSaving] = useState(false)
    const [deleting, setDeleting] = useState(false)

    const onSave = async () => {
        if (!activeEntity || !detailObj) return
        if (!validateAll()) return
        const payload = buildPayload()
        setSaving(true)
        try {
            if (createMode) {
                const newId = await api<string>(createUrl(activeEntity.apiPrefix), {
                    method: "POST",
                    body: JSON.stringify(payload),
                })
                if (activeEntity.idField) payload[activeEntity.idField] = newId
                else payload.id = newId
                setDetailObj(payload)
                setBaselineFrom(payload)
                setCreateMode(false)
                setEditing(false)
            } else {
                const id = getRowIdFromFields(payload, activeEntity.idField)
                if (!id) {
                    alert(t.common.error)
                    setSaving(false)
                    return
                }
                await api<string>(updateUrl(activeEntity.apiPrefix), {
                    method: "POST",
                    body: JSON.stringify(payload),
                })
                setDetailObj(payload)
                setBaselineFrom(payload)
                setEditing(false)
            }
            await loadRows(activeEntity)
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : t.profile.saveFailed
            alert(errorMessage)
        } finally {
            setSaving(false)
        }
    }

    const [confirmOpen, setConfirmOpen] = useState<null | { kind: "close" | "delete" }>(null)
    const requestCloseDetail = () => {
        if (isDirty) setConfirmOpen({ kind: "close" })
        else resetDetail()
    }
    const onDelete = () => setConfirmOpen({ kind: "delete" })
    const confirmDelete = async () => {
        if (!activeEntity || !detailObj) return
        const id = getRowIdFromFields(detailObj, activeEntity.idField)
        if (!id) {
            alert(t.common.error)
            return
        }
        setDeleting(true)
        try {
            await api<void>(deleteByIdUrl(activeEntity.apiPrefix, id), { method: "DELETE" })
            await loadRows(activeEntity)
            resetDetail()
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : t.common.error
            alert(errorMessage)
        } finally {
            setDeleting(false)
            setConfirmOpen(null)
        }
    }

    const startDrag = () => {
        if (!gridRef.current) return
        const root = gridRef.current
        const bounds = root.getBoundingClientRect()
        const onMove = (ev: MouseEvent) => {
            const y = ev.clientY
            const clamped = Math.max(bounds.top + 80, Math.min(bounds.bottom - 80, y))
            const ratio = (bounds.bottom - clamped) / (bounds.height || 1)
            setDetailRatio(Number.isFinite(ratio) ? Math.min(0.9, Math.max(0.2, ratio)) : 0.5)
        }
        const onUp = () => {
            document.removeEventListener("mousemove", onMove)
            document.removeEventListener("mouseup", onUp)
        }
        document.addEventListener("mousemove", onMove)
        document.addEventListener("mouseup", onUp)
    }

    /* ========= Render ========= */
    return (
        <div className="mx-auto w-full max-w-[1920px] space-y-4 px-4 py-6 sm:px-6 lg:px-8">
        <section
            ref={containerRef}
            style={{ height: containerH ?? undefined }}
            className="relative flex flex-col overflow-hidden rounded-2xl glass no-glass-hover p-4 sm:p-6"
        >
            {/* Backdrop overlay for mobile – keep it lighter so page doesn't look too dark */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/25 z-30 sm:hidden"
                    onClick={() => setSidebarOpen(false)}
                    aria-hidden="true"
                />
            )}
            {/* Sidebar */}
            <div
                className={`absolute inset-y-0 left-0 z-40 ${SIDEBAR_WIDTH_CLASS} transform transition-transform duration-300 ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <aside className="glass no-glass-hover h-full p-4 overflow-y-auto rounded-2xl">
                    <div className="flex flex-col gap-3">
                        {/* Close button for mobile - only show when sidebar is open */}
                        {sidebarOpen && (
                            <div className="flex items-center justify-between gap-2 sm:hidden mb-1">
                                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex-shrink-0">{t.profile.system}</span>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        setSidebarOpen(false)
                                    }}
                                    className="relative z-10 inline-flex items-center justify-center w-8 h-8 rounded-lg border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 transition active:scale-95 flex-shrink-0 pointer-events-auto"
                                    aria-label={t.common.close}
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        )}

                    <div className="mb-3 relative">
                        <input
                            value={entitiesSearch}
                            onChange={(e) => setEntitiesSearch(e.target.value)}
                            placeholder="Search sections…"
                            className="glass w-full h-10 pl-9 rounded-2xl outline-none border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-300 shadow-none overflow-hidden"
                        />
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>

                    <div className="space-y-2">
                        {entitiesLoading && <div className="text-sm opacity-80 px-1">{t.common.loading}</div>}
                        {entitiesError && (
                            <div className="text-sm text-rose-600 px-1 flex items-center gap-2">
                                {entitiesError}
                                <button type="button" className="underline" onClick={() => void loadEntities()}>
                                    {t.profile.tryAgain}
                                </button>
                            </div>
                        )}
                        {!entitiesLoading && !entitiesError && filteredEntities.length === 0 && (
                            <div className="text-sm opacity-80 px-1">No sections found.</div>
                        )}

                        {filteredEntities.map((e) => {
                            const active = activeEntityId === e.id
                            return (
                                <button
                                    key={e.id}
                                    type="button"
                                    onClick={() => {
                                        setActiveEntityId(e.id)
                                        closeSidebarOnMobile(setSidebarOpen)
                                    }}
                                    className={clsx(
                                        "w-full flex items-center justify-between rounded-2xl border px-3 py-2 transition shadow-sm",
                                        active
                                            ? "border-sushiboss-chestnut bg-sushiboss-brown text-white"
                                            : "border-zinc-200 bg-white/10 dark:border-white/10 dark:bg-white/10"
                                    )}
                                >
                                    <span className="font-medium">{e.label}</span>
                                </button>
                            )
                        })}
                    </div>
                    </div>
                </aside>
            </div>

            {/* Wrapper що зсувається */}
            <div className={`transition-[padding] duration-300 ${sidebarOpen ? "pl-0 sm:pl-72" : "pl-0"} flex flex-col min-h-0 h-full`}>
                {/* Top bar */}
                <div className="flex-none">
                    <div className="mb-3 flex items-center gap-3">
                        {/* Toggle sidebar button */}
                        <button
                            type="button"
                            onClick={() => setSidebarOpen((s) => !s)}
                            className="glass rounded-md h-11 px-3 items-center gap-2 hover:bg-white/70 dark:hover:bg-white/10 z-10 flex flex-none shrink-0 min-w-[44px] sm:min-w-0"
                            aria-label={t.profile.system}
                        >
                            {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
                            <span className="hidden sm:inline">{t.profile.system}</span>
                        </button>

                    <div className="relative flex-1">
                        <input
                            value={rowsSearch}
                            onChange={(e) => setRowsSearch(e.target.value)}
                            placeholder="Filter..."
                            className="glass w-full h-11 px-9 rounded-2xl outline-none border border-zinc-200  bg-white/10 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-300 shadow-none overflow-hidden"
                        />
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>

                    <button
                        type="button"
                        onClick={onCreate}
                        className="btn-primary px-4 h-11 rounded-2xl flex items-center justify-center"
                        title={t.common.submit}
                    >
                        <Plus size={16} />
                    </button>
                </div>
            </div>

                    {/* Main */}
                    <div className="flex-1 min-h-0 flex flex-col">
                {!activeEntity && (
                    <div className="flex-1 min-h-0 grid place-items-center">
                        <div className="w-full max-w-xl space-y-3 text-center">
                            <div className="text-lg font-semibold">Select an entity on the left…</div>
                        </div>
                    </div>
                )}

                {activeEntity && (
                    <div
                        ref={gridRef}
                        className="grid min-h-0 flex-1 gap-3"
                        style={{ gridTemplateRows: detailOpen ? `${1 - detailRatio}fr 10px ${detailRatio}fr` : "1fr 0 0" }}
                    >
                        {/* Grid */}
                        <div className="min-h-0 overflow-hidden">
                            <div className="rounded-2xl h-full flex flex-col overflow-hidden border border-zinc-200 dark:border-white/10 bg-white/10 backdrop-blur">
                                <div className="px-3 py-2 border-b border-white/10 rounded-t-2xl sticky top-0 z-10 bg-white/20 backdrop-blur">
                                    <div className="text-sm font-medium">
                                        {activeEntity.label} — {filteredRows.length}
                                    </div>
                                </div>
                                <div className="flex-1 overflow-auto">
                                    <table className="w-full text-sm table-fixed">
                                        <thead className="sticky top-0 z-10">
                                        <tr className="bg-black/40 backdrop-blur">
                                            {columnDefs.length === 0 ? (
                                                <th className="text-left px-3 py-2">Data</th>
                                            ) : (
                                                columnDefs.map((c) => (
                                                    <th
                                                        key={c.key}
                                                        className={clsx(
                                                            "text-left px-3 py-2 font-semibold text-zinc-100",
                                                            /system\s*message|parameters/i.test(c.label) ? "w-[28rem] max-w-[28rem]" : "w-[12rem] max-w-[12rem]"
                                                        )}
                                                        title={c.label}
                                                    >
                                                        <div className="truncate">{c.label}</div>
                                                    </th>
                                                ))
                                            )}
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {rowsLoading && (
                                            <tr>
                                                <td className="px-3 py-[0.375rem] opacity-80" colSpan={Math.max(columnDefs.length, 1)}>
                                                    {t.common.loading}
                                                </td>
                                            </tr>
                                        )}
                                        {rowsError && (
                                            <tr>
                                                <td className="px-3 py-[0.375rem] text-rose-500" colSpan={Math.max(columnDefs.length, 1)}>
                                                    {rowsError}
                                                </td>
                                            </tr>
                                        )}
                                        {!rowsLoading && !rowsError && filteredRows.length === 0 && (
                                            <tr>
                                                <td className="px-3 py-[0.375rem] opacity-80" colSpan={Math.max(columnDefs.length, 1)}>
                                                    No results
                                                </td>
                                            </tr>
                                        )}

                                        {!rowsLoading &&
                                            !rowsError &&
                                            filteredRows.map((row, idx) => {
                                                const selected = selectedRowIdx === idx && detailOpen && !createMode
                                                return (
                                                    <tr
                                                        key={idx}
                                                        className={clsx(
                                                            "cursor-pointer transition",
                                                            // 2) white mode zebra: make second line darker; dark mode keeps previous
                                                            idx % 2 === 1 ? "bg-zinc-200 dark:bg-white/20" : "bg-transparent",
                                                            "hover:bg-zinc-400/80 dark:hover:bg-white/40",
                                                            selected &&
                                                                "bg-sushiboss-brown/25 hover:bg-sushiboss-brown/35 dark:bg-sushiboss-brown/30 dark:hover:bg-sushiboss-brown/40 ring-1 ring-inset ring-sushiboss-brown/35"
                                                        )}
                                                        onClick={() => onRowClick(row, idx)}
                                                        onDoubleClick={() => onRowDoubleClick(row, idx)}
                                                    >
                                                        {columnDefs.length === 0 ? (
                                                            <td className="px-3 py-[0.375rem]">
                                                                <div className="truncate">{toCellString(row)}</div>
                                                            </td>
                                                        ) : (
                                                            columnDefs.map((c) => (
                                                                <td key={c.key} className="px-3 py-[0.375rem] align-top">
                                                                    <div
                                                                        className={clsx(
                                                                            "truncate whitespace-nowrap",
                                                                            /system\s*message|parameters/i.test(c.label) ? "max-w-[28rem]" : "max-w-[12rem]"
                                                                        )}
                                                                        title={toCellString(row?.[c.key])}
                                                                    >
                                                                        {toCellString(row?.[c.key])}
                                                                    </div>
                                                                </td>
                                                            ))
                                                        )}
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Splitter */}
                        <div className={clsx(detailOpen ? "opacity-100" : "opacity-0 pointer-events-none", "flex items-center justify-center")}>
                            <div
                                onMouseDown={startDrag}
                                className="h-2 w-[96%] mx-auto rounded-full dark:bg-white/20 bg-white dark:hover:bg-white/35 hover:bg-white/90 transition cursor-row-resize border dark:border-white/10 border-zinc-200"
                                title={t.common.edit}
                            />
                        </div>

                        {/* Detail */}
                        <div className="min-h-0 overflow-hidden">
                            {detailOpen && (
                                <div className="rounded-2xl h-full p-4 flex flex-col border border-zinc-200 dark:border-white/10 bg-white/10 backdrop-blur">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="text-sm font-semibold">Details</div>
                                        <div className="flex items-center gap-2">
                                            {/* 1) WHITE BUTTON STYLE for all non-primary/gray/red buttons */}
                                            {!editing && (
                                                <button
                                                    type="button"
                                                    onClick={() => setEditing(true)}
                                                    className="rounded-2xl px-3 h-9 border border-zinc-200 bg-white shadow-sm hover:bg-white/90 dark:border-white/10 dark:bg-white/10"
                                                    title={t.common.edit}
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                            )}
                                            {editing && (
                                                <button
                                                    type="button"
                                                    onClick={onSave}
                                                    disabled={saving}
                                                    className="btn-primary px-6 h-9 rounded-2xl"
                                                    title={t.common.save}
                                                >
                          <span className="inline-flex items-center gap-1">
                            <Save size={16} /> {saving ? t.profile.saving : t.common.save}
                          </span>
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={onDelete}
                                                disabled={createMode || deleting}
                                                className="rounded-2xl px-3 h-9 bg-rose-500 hover:bg-rose-600 text-white disabled:opacity-60"
                                                title={t.common.delete}
                                            >
                        <span className="inline-flex items-center gap-1">
                          <Trash2 size={16} /> {t.common.delete}
                        </span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={requestCloseDetail}
                                                className="rounded-2xl px-3 h-9 border border-zinc-200 bg-white shadow-sm hover:bg-white/90 dark:border-white/10 dark:bg-white/10"
                                                title={t.common.close}
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    {detailLoading && <div className="text-sm opacity-80 mb-2">{t.common.loading}</div>}

                                    {activeEntity?.fields?.length ? (
                                        <GeneratedForm
                                            fields={activeEntity.fields}
                                            value={detailObj}
                                            setValue={setDetailObj}
                                            rawMap={rawMap}
                                            setRawMap={setRawMap}
                                            errors={fieldErr}
                                            setErrors={setFieldErr}
                                            readonly={!editing}
                                            hideFields={(fieldSpec) => !!fieldSpec.hidden}
                                            onTouch={(name) => setTouched((t) => ({ ...t, [name]: true }))}
                                            onOpenJsonDialog={(field, content, ro) =>
                                                setExpandDialog({ title: field.label || field.name, value: content, type: "json", readonly: ro, fieldName: field.name })
                                            }
                                            onOpenLongTextDialog={(field, content, ro) =>
                                                setExpandDialog({ title: field.label || field.name, value: content, type: "text", readonly: ro, fieldName: field.name })
                                            }
                                        />
                                    ) : (
                                        <div className="text-sm opacity-80">No field metadata provided.</div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}
                    </div>
            </div>

            {/* Confirm dialogs (keep wrapper, theme-aware) */}
            {confirmOpen?.kind === "delete" && (
                <ConfirmDialog
                    title={t.common.delete}
                    message={t.common.confirm}
                    confirmClass="bg-rose-500 hover:bg-rose-600 text-white"
                    confirmLabel={deleting ? t.profile.saving : t.common.delete}
                    onCancel={() => setConfirmOpen(null)}
                    onConfirm={confirmDelete}
                    disabled={deleting}
                />
            )}
            {confirmOpen?.kind === "close" && (
                <ConfirmDialog
                    title={t.common.cancel}
                    message={t.common.confirm}
                    confirmClass="bg-rose-500 hover:bg-rose-600 text-white"
                    confirmLabel={t.common.cancel}
                    onCancel={() => setConfirmOpen(null)}
                    onConfirm={() => {
                        setConfirmOpen(null)
                        resetDetail()
                    }}
                />
            )}

            {expandDialog && (
                <LargeFieldDialog
                    title={expandDialog.title}
                    value={expandDialog.value}
                    type={expandDialog.type}
                    readonly={expandDialog.readonly}
                    onCancel={() => setExpandDialog(null)}
                    onSave={(v) => {
                        if (expandDialog.readonly) return
                        if (expandDialog.type === "json") {
                            try {
                                JSON.parse(v)
                            } catch (e: unknown) {
                                const errorMessage = e instanceof Error ? e.message : t.common.error
                                alert(errorMessage)
                                return
                            }
                        }
                        setRawMap((m) => ({ ...m, [expandDialog.fieldName]: v }))
                        setExpandDialog(null)
                    }}
                />
            )}
        </section>
        </div>
    )
}

/* ========= Generated form ========= */
function GeneratedForm({
                           fields,
                           value,
                           setValue,
                           rawMap,
                           setRawMap,
                           errors,
                           setErrors,
                           readonly,
                           hideFields,
                           onTouch,
                           onOpenJsonDialog,
                           onOpenLongTextDialog,
                       }: {
    fields: AdminFieldSpec[]
    value: Record<string, unknown> | null
    setValue: (v: Record<string, unknown>) => void
    rawMap: Record<string, string>
    setRawMap: (m: Record<string, string>) => void
    errors: Record<string, string | null>
    setErrors: (e: Record<string, string | null>) => void
    readonly: boolean
    hideFields?: (fieldSpec: AdminFieldSpec) => boolean
    onTouch: (name: string) => void
    onOpenJsonDialog: (field: AdminFieldSpec, content: string, readonlyMode: boolean) => void
    onOpenLongTextDialog: (field: AdminFieldSpec, content: string, readonlyMode: boolean) => void
}) {
    const tr = useTranslation()
    if (!value) return null

    const onChange = (name: string, newVal: unknown) => {
        setValue({ ...value, [name]: newVal })
        onTouch(name)
    }
    const onChangeRaw = (name: string, raw: string) => {
        const next = { ...rawMap, [name]: raw }
        setRawMap(next)
        onTouch(name)
        try {
            JSON.parse(raw)
            setErrors({ ...errors, [name]: null })
        } catch {
            setErrors({ ...errors, [name]: "Invalid JSON" })
        }
    }

    const bigH = "min-h-[200px] md:min-h-[240px]"

    return (
        <div className="flex-1 overflow-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {fields.map((f) => {
                    if (hideFields?.(f)) return null
                    const fieldType = normalizeType(f.type)
                    const label = f.label || f.name
                    const required = !!f.required
                    const readOnly = !!f.readOnly || readonly
                    const val = value[f.name]
                    const err = errors[f.name]
                    const longStringFeature = !!f.longStringFeature

                    if (fieldType === "boolean") {
                        return (
                            <Field key={f.name} label={label} required={required}>
                                <GlassSwitch checked={!!val} disabled={readOnly} onChange={(v) => onChange(f.name, v)} />
                                {err && <div className="text-xs text-rose-500 mt-1">{err}</div>}
                            </Field>
                        )
                    }

                    if (fieldType === "number") {
                        return (
                            <Field key={f.name} label={label} required={required}>
                                <input
                                    type="number"
                                    readOnly={readOnly}
                                    value={typeof val === "number" ? val : val === null || val === undefined ? "" : String(val)}
                                    onChange={(e) => onChange(f.name, e.target.value === "" ? null : Number(e.target.value))}
                                    min={f.min}
                                    max={f.max}
                                    className={clsx(
                                        "w-full h-11 px-3 rounded-2xl outline-none",
                                        "border border-zinc-200 bg-white shadow-sm",
                                        "dark:border-white/10 dark:bg-white/10",
                                        err && "ring-1 ring-rose-500"
                                    )}
                                    placeholder="0"
                                />
                                {err && <div className="text-xs text-rose-500 mt-1">{err}</div>}
                            </Field>
                        )
                    }

                    if (fieldType === "enum" && (f.enumOptions?.length ?? 0) > 0) {
                        return (
                            <Field key={f.name} label={label} required={required}>
                                <div className="relative">
                                    <select
                                        disabled={readOnly}
                                        value={val === null || val === undefined ? "" : String(val)}
                                        onChange={(e) => onChange(f.name, e.target.value)}
                                        className={clsx(
                                            "w-full h-11 pl-3 pr-9 rounded-2xl outline-none appearance-none",
                                            "border border-zinc-200 bg-white shadow-sm",
                                            "dark:border-white/10 dark:bg-white/10",
                                            err && "ring-1 ring-rose-500"
                                        )}
                                    >
                                        {f.enumOptions!.map((opt) => (
                                            <option key={opt} value={opt}>
                                                {opt}
                                            </option>
                                        ))}
                                    </select>
                                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-70 pointer-events-none" />
                                </div>
                                {err && <div className="text-xs text-rose-500 mt-1">{err}</div>}
                            </Field>
                        )
                    }

                    if (fieldType === "json") {
                        const raw = rawMap[f.name] ?? (val != null ? JSON.stringify(val, null, 2) : "{}")
                        // REGULAR FIELD SIZE (not col-span-2)
                        return (
                            <Field key={f.name} label={label} required={required}>
                                <div className="relative">
                  <textarea
                      readOnly={readOnly}
                      value={raw}
                      onChange={(e) => onChangeRaw(f.name, e.target.value)}
                      className={clsx(
                          "textarea h-11 w-full rounded-2xl pr-9 py-1.5",
                          "border border-zinc-200 bg-white shadow-sm",
                          "dark:border-white/10 dark:bg-white/10",
                          err && "ring-1 ring-rose-500"
                      )}
                      placeholder="{}"
                  />
                                    {/* WHITE BUTTON STYLE for expand buttons */}
                                    <button
                                        type="button"
                                        onClick={() => onOpenJsonDialog(f, raw, readOnly)}
                                        className="absolute right-2 top-2 rounded-xl px-2 py-1 border border-zinc-200 bg-white shadow-sm hover:bg-white/90 dark:border-white/10 dark:bg-white/10"
                                        title={tr.common.viewFullscreen}
                                    >
                                        <Maximize2 size={14} />
                                    </button>
                                </div>
                                {err && <div className="text-xs text-rose-500 mt-1">{err}</div>}
                            </Field>
                        )
                    }

                    if (fieldType === "text" || (fieldType === "string" && longStringFeature)) {
                        const content = String(val ?? "")
                        return (
                            <Field key={f.name} label={label} required={required} className="md:col-span-2">
                                <div className="relative">
                  <textarea
                      readOnly={readOnly}
                      value={content}
                      onChange={(e) => onChange(f.name, e.target.value)}
                      className={clsx(
                          "textarea w-full rounded-2xl",
                          "border border-zinc-200 bg-white shadow-sm",
                          "dark:border-white/10 dark:bg-white/10",
                          bigH,
                          err && "ring-1 ring-rose-500"
                      )}
                      placeholder={f.name}
                  />
                                    {/* WHITE BUTTON STYLE for expand buttons */}
                                    <button
                                        type="button"
                                        onClick={() => onOpenLongTextDialog(f, content, readOnly)}
                                        className="absolute right-2 top-2 rounded-xl px-2 py-1 border border-zinc-200 bg-white shadow-sm hover:bg-white/90 dark:border-white/10 dark:bg-white/10"
                                        title={tr.common.viewFullscreen}
                                    >
                                        <Maximize2 size={14} />
                                    </button>
                                </div>
                                {err && <div className="text-xs text-rose-500 mt-1">{err}</div>}
                            </Field>
                        )
                    }

                    // default "string"
                    return (
                        <Field key={f.name} label={label} required={required}>
                            <input
                                readOnly={readOnly}
                                value={val === null || val === undefined ? "" : String(val)}
                                onChange={(e) => onChange(f.name, e.target.value)}
                                className={clsx(
                                    "w-full h-11 px-3 rounded-2xl outline-none",
                                    "border border-zinc-200 bg-white shadow-sm",
                                    "dark:border-white/10 dark:bg-white/10",
                                    err && "ring-1 ring-rose-500"
                                )}
                                placeholder={f.name}
                            />
                            {err && <div className="text-xs text-rose-500 mt-1">{err}</div>}
                        </Field>
                    )
                })}
            </div>
        </div>
    )
}

/* ========= Field wrapper ========= */
function Field({
                   label,
                   children,
                   className,
                   required,
               }: {
    label: string
    children: React.ReactNode
    className?: string
    required?: boolean
}) {
    return (
        <div className={className}>
            <div className="text-xs mb-1 opacity-80">
                {label} {required && <span className="text-rose-500">*</span>}
            </div>
            {children}
        </div>
    )
}

/* ========= Switch (full-track gradient, smoother colors, calibrated knob) ========= */
function GlassSwitch({
                         checked,
                         onChange,
                         disabled,
                     }: {
    checked: boolean
    onChange: (v: boolean) => void
    disabled?: boolean
}) {
    return (
        <button
            type="button"
            onClick={() => !disabled && onChange(!checked)}
            className={clsx(
                "relative inline-flex items-center h-8 w-14 p-[3px] rounded-full transition",
                checked
                    ? "bg-[linear-gradient(90deg,#22c55e,#86efac)]" // smooth green
                    : "bg-[linear-gradient(90deg,#f43f5e,#fb7185)]", // smooth red
                disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
            )}
            aria-pressed={checked}
            title={checked ? "true" : "false"}
        >
      <span
          className={clsx(
              "h-6 w-6 rounded-full transition flex items-center justify-center text-[10px] font-bold text-white",
              checked ? "translate-x-[26px] bg-black/10" : "translate-x-0 bg-black/10"
          )}
      >
        {checked ? <Check size={12} /> : <X size={12} />}
      </span>
        </button>
    )
}

/* ========= Dialogs (keep wrapper as provided, theme-aware card + border in light) ========= */
function ConfirmDialog({
                           title,
                           message,
                           confirmLabel = "OK",
                           confirmClass = "btn-primary",
                           onConfirm,
                           onCancel,
                           disabled,
                       }: {
    title: string
    message: string
    confirmLabel?: string
    confirmClass?: string
    onConfirm: () => void
    onCancel: () => void
    disabled?: boolean
}) {
    return createPortal(
        <div className="fixed inset-0 z-[150] grid place-items-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onCancel} aria-hidden />
            <div className="relative rounded-2xl p-5 w-full max-w-md bg-zinc-100 text-zinc-900 border border-black/10 shadow-2xl dark:bg-[#0f1612] dark:text-zinc-100 dark:border-sushiboss-ash/20">
                <div className="text-lg font-semibold mb-2">{title}</div>
                <div className="text-sm text-zinc-700 dark:text-zinc-300 mb-4">{message}</div>
                <div className="flex items-center justify-end gap-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-2xl px-4 h-10 bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 shadow-sm dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:border-zinc-700"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={onConfirm}
                        className={clsx("rounded-2xl px-4 h-10", confirmClass, disabled && "opacity-60 cursor-not-allowed")}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    )
}

function LargeFieldDialog({
                              title,
                              value,
                              type,
                              readonly,
                              onSave,
                              onCancel,
                          }: {
    title: string
    value: string
    type: "json" | "text"
    readonly: boolean
    onSave: (v: string) => void
    onCancel: () => void
}) {
    const [v, setV] = useState(value)
    const [err, setErr] = useState<string | null>(null)

    useEffect(() => {
        setV(value)
        setErr(null)
    }, [value])

    const onChange = (txt: string) => {
        setV(txt)
        if (type === "json") {
            try {
                JSON.parse(txt)
                setErr(null)
            } catch (e: unknown) {
                const errorMessage = e instanceof Error ? e.message : "Invalid JSON"
                setErr(errorMessage)
            }
        }
    }

    return createPortal(
        <div className="fixed inset-0 z-[150] grid place-items-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onCancel} aria-hidden />
            <div className="relative rounded-2xl p-5 w-[min(920px,92vw)] bg-zinc-100 text-zinc-900 border border-black/10 shadow-2xl dark:bg-[#0f1612] dark:text-zinc-100 dark:border-sushiboss-ash/20">
                <div className="text-lg font-semibold mb-2">{title}</div>
                <div className="mb-3">
          <textarea
              value={v}
              readOnly={readonly}
              onChange={(e) => onChange(e.target.value)}
              className={clsx(
                  "textarea w-full min-h-[420px] rounded-2xl",
                  "bg-zinc-50 border border-zinc-200 shadow-sm",
                  "dark:bg-zinc-800 dark:border-zinc-700",
                  !readonly && err && "ring-1 ring-rose-500"
              )}
              placeholder={type === "json" ? "{}" : ""}
          />
                    {!readonly && err && <div className="text-xs text-rose-600 mt-1">{err}</div>}
                </div>
                <div className="flex items-center justify-end gap-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-2xl px-4 h-10 bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 shadow-sm dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:border-zinc-700"
                    >
                        Close
                    </button>
                    {!readonly && (
                        <button
                            type="button"
                            onClick={() => onSave(v)}
                            disabled={!!err}
                            className="btn-primary px-6 h-10 rounded-2xl disabled:opacity-60"
                        >
                            Save
                        </button>
                    )}
                </div>
            </div>
        </div>,
        document.body
    )
}