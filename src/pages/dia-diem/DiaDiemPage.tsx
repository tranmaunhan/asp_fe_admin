import { useEffect, useState, type FormEvent } from 'react'
import { MapPin, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import {
    createLocation,
    deleteLocation,
    getLocations,
    updateLocation,
    type LocationDto,
} from '../../lib/locationApi'

type LocationType = 'Station' | 'City' | 'Stop' | 'District' | 'HIGHWAY'

const TYPE_LABELS: Record<LocationType, string> = {
    Station: 'Ben / Tram',
    City: 'Thanh pho',
    Stop: 'Diem dung',
    District: 'Quan / Huyen',
    HIGHWAY: 'Cao toc',
}

const emptyCreateForm = {
    name: '',
    address: '',
    type: 'Station' as LocationType,
}

const emptyEditForm = {
    name: '',
    address: '',
    type: 'Station' as LocationType,
}

export default function DiaDiemPage() {
    const [locations, setLocations] = useState<LocationDto[]>([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [editingId, setEditingId] = useState<number | null>(null)
    const [createForm, setCreateForm] = useState(emptyCreateForm)
    const [editForm, setEditForm] = useState(emptyEditForm)

    const loadLocations = async () => {
        try {
            setLoading(true)
            setError('')
            const response = await getLocations()
            setLocations(response.data)
        } catch (error) {
            const message =
                error instanceof Error ? error.message : 'Khong tai duoc danh sach dia diem'
            setError(message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadLocations()
    }, [])

    const startEdit = (location: LocationDto) => {
        setEditingId(location.id)
        setEditForm({
            name: location.name,
            address: location.address,
            type: (location.type as LocationType) ?? 'Station',
        })
        setError('')
        setSuccess('')
    }

    const cancelEdit = () => {
        setEditingId(null)
        setEditForm(emptyEditForm)
    }

    const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        if (!createForm.name.trim()) {
            setError('Vui long nhap ten dia diem')
            return
        }

        try {
            setSubmitting(true)
            setError('')
            setSuccess('')

            await createLocation({
                name: createForm.name.trim(),
                address: createForm.address.trim(),
                type: createForm.type,
            })

            setCreateForm(emptyCreateForm)
            setSuccess('Da tao dia diem moi thanh cong')
            await loadLocations()
        } catch (error) {
            const message =
                error instanceof Error ? error.message : 'Khong tao duoc dia diem moi'
            setError(message)
        } finally {
            setSubmitting(false)
        }
    }

    const handleSaveEdit = async (id: number) => {
        if (!editForm.name.trim()) {
            setError('Vui long nhap ten dia diem')
            return
        }

        try {
            setSubmitting(true)
            setError('')
            setSuccess('')

            await updateLocation(id, {
                name: editForm.name.trim(),
                address: editForm.address.trim(),
                type: editForm.type,
            })

            cancelEdit()
            setSuccess('Da cap nhat dia diem thanh cong')
            await loadLocations()
        } catch (error) {
            const message =
                error instanceof Error ? error.message : 'Khong cap nhat duoc dia diem'
            setError(message)
        } finally {
            setSubmitting(false)
        }
    }

    const handleDelete = async (id: number) => {
        const confirmed = window.confirm('Ban co chac muon xoa dia diem nay?')
        if (!confirmed) {
            return
        }

        try {
            setSubmitting(true)
            setError('')
            setSuccess('')

            await deleteLocation(id)
            setSuccess('Da xoa dia diem thanh cong')
            await loadLocations()
        } catch (error) {
            const message =
                error instanceof Error ? error.message : 'Khong xoa duoc dia diem'
            setError(message)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-orange-50/60 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl space-y-6">
                <section className="overflow-hidden rounded-[28px] bg-gradient-to-r from-orange-950 via-orange-800 to-amber-500 px-6 py-6 text-white shadow-xl sm:px-8">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-2xl">
                            <p className="mb-2 text-sm font-medium uppercase tracking-[0.28em] text-orange-100/90">
                                Mang luoi diem dung
                            </p>
                            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                Quan ly dia diem
                            </h1>
                            <p className="mt-3 max-w-xl text-sm text-orange-100/85 sm:text-base">
                                Theo doi cac ben xe, diem dung va dia chi phuc vu cho toan bo he
                                thong tuyen.
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                                <p className="text-sm text-orange-100/80">Tong dia diem</p>
                                <p className="mt-2 text-3xl font-semibold">{locations.length}</p>
                            </div>
                            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                                <p className="text-sm text-orange-100/80">Loai hien co</p>
                                <p className="mt-2 text-3xl font-semibold">
                                    {new Set(locations.map((location) => location.type)).size}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="rounded-[28px] border border-orange-100 bg-white p-5 shadow-[0_18px_45px_rgba(194,65,12,0.08)] sm:p-6">
                    <div className="mb-5 flex items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-semibold text-orange-950">
                                Them dia diem moi
                            </h2>
                            <p className="mt-1 text-sm text-orange-700/70">
                                Su dung form ben duoi de tao nhanh dia diem trong he thong.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={loadLocations}
                            disabled={loading || submitting}
                            className="inline-flex items-center gap-2 rounded-xl border border-orange-100 bg-orange-50 px-4 py-3 text-sm font-medium text-orange-700 transition hover:bg-orange-100 disabled:opacity-60"
                        >
                            <RefreshCw size={16} />
                            Tai lai
                        </button>
                    </div>

                    {success && (
                        <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                            {success}
                        </div>
                    )}

                    {error && (
                        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleCreate} className="grid gap-4 lg:grid-cols-[1.2fr_1.4fr_0.9fr_auto]">
                        <label className="block space-y-2">
                            <span className="text-sm font-medium text-orange-900">Ten dia diem</span>
                            <input
                                value={createForm.name}
                                onChange={(event) =>
                                    setCreateForm((current) => ({
                                        ...current,
                                        name: event.target.value,
                                    }))
                                }
                                className="w-full rounded-2xl border border-orange-100 bg-white px-4 py-3 text-sm text-orange-950 outline-none transition focus:border-orange-400"
                                placeholder="Vi du: Ben xe Mien Tay"
                            />
                        </label>

                        <label className="block space-y-2">
                            <span className="text-sm font-medium text-orange-900">Dia chi</span>
                            <input
                                value={createForm.address}
                                onChange={(event) =>
                                    setCreateForm((current) => ({
                                        ...current,
                                        address: event.target.value,
                                    }))
                                }
                                className="w-full rounded-2xl border border-orange-100 bg-white px-4 py-3 text-sm text-orange-950 outline-none transition focus:border-orange-400"
                                placeholder="Nhap dia chi chi tiet"
                            />
                        </label>

                        <label className="block space-y-2">
                            <span className="text-sm font-medium text-orange-900">Loai</span>
                            <select
                                value={createForm.type}
                                onChange={(event) =>
                                    setCreateForm((current) => ({
                                        ...current,
                                        type: event.target.value as LocationType,
                                    }))
                                }
                                className="w-full rounded-2xl border border-orange-100 bg-white px-4 py-3 text-sm text-orange-950 outline-none transition focus:border-orange-400"
                            >
                                {Object.entries(TYPE_LABELS).map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <div className="flex items-end">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-orange-600 disabled:opacity-60"
                            >
                                <Plus size={16} />
                                {submitting ? 'Dang luu...' : 'Tao moi'}
                            </button>
                        </div>
                    </form>
                </section>

                <section className="rounded-[28px] border border-orange-100 bg-white shadow-[0_18px_45px_rgba(194,65,12,0.08)]">
                    <div className="flex items-center justify-between border-b border-orange-100 px-5 py-4 sm:px-6">
                        <div>
                            <h2 className="text-lg font-semibold text-orange-950">
                                Danh sach dia diem
                            </h2>
                            <p className="mt-1 text-sm text-orange-700/70">
                                Chinh sua nhanh ngay tren tung dong du lieu.
                            </p>
                        </div>

                        <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5 text-sm font-medium text-orange-700">
                            <MapPin size={16} />
                            {locations.length} dia diem
                        </div>
                    </div>

                    {loading ? (
                        <div className="px-6 py-14 text-center text-orange-700/70">
                            Dang tai danh sach dia diem...
                        </div>
                    ) : locations.length === 0 ? (
                        <div className="px-6 py-16 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                                <MapPin size={24} />
                            </div>
                            <h3 className="mt-4 text-lg font-semibold text-orange-950">
                                Chua co dia diem nao
                            </h3>
                            <p className="mt-2 text-sm text-orange-700/70">
                                Hay tao dia diem dau tien de bat dau quan ly he thong.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead className="bg-orange-50/80">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-orange-700/70">
                                            ID
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-orange-700/70">
                                            Ten dia diem
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-orange-700/70">
                                            Dia chi
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-orange-700/70">
                                            Loai
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-orange-700/70">
                                            Hanh dong
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {locations.map((location) => (
                                        <tr key={location.id} className="border-t border-orange-100">
                                            <td className="px-6 py-4 align-top text-sm font-medium text-orange-950">
                                                #{location.id}
                                            </td>
                                            <td className="px-6 py-4 align-top">
                                                {editingId === location.id ? (
                                                    <input
                                                        value={editForm.name}
                                                        onChange={(event) =>
                                                            setEditForm((current) => ({
                                                                ...current,
                                                                name: event.target.value,
                                                            }))
                                                        }
                                                        className="w-full rounded-xl border border-orange-100 bg-white px-3 py-2 text-sm text-orange-950 outline-none transition focus:border-orange-400"
                                                    />
                                                ) : (
                                                    <div className="font-medium text-orange-950">
                                                        {location.name}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 align-top">
                                                {editingId === location.id ? (
                                                    <input
                                                        value={editForm.address}
                                                        onChange={(event) =>
                                                            setEditForm((current) => ({
                                                                ...current,
                                                                address: event.target.value,
                                                            }))
                                                        }
                                                        className="w-full rounded-xl border border-orange-100 bg-white px-3 py-2 text-sm text-orange-950 outline-none transition focus:border-orange-400"
                                                    />
                                                ) : (
                                                    <div className="text-sm text-orange-900/75">
                                                        {location.address || 'Chua cap nhat dia chi'}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 align-top">
                                                {editingId === location.id ? (
                                                    <select
                                                        value={editForm.type}
                                                        onChange={(event) =>
                                                            setEditForm((current) => ({
                                                                ...current,
                                                                type: event.target.value as LocationType,
                                                            }))
                                                        }
                                                        className="w-full rounded-xl border border-orange-100 bg-white px-3 py-2 text-sm text-orange-950 outline-none transition focus:border-orange-400"
                                                    >
                                                        {Object.entries(TYPE_LABELS).map(
                                                            ([value, label]) => (
                                                                <option key={value} value={value}>
                                                                    {label}
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                ) : (
                                                    <span className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-sm font-medium text-orange-700">
                                                        {TYPE_LABELS[
                                                            (location.type as LocationType) ??
                                                                'Station'
                                                        ] ?? location.type}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 align-top">
                                                <div className="flex flex-wrap gap-2">
                                                    {editingId === location.id ? (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleSaveEdit(location.id)
                                                                }
                                                                disabled={submitting}
                                                                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-orange-600 disabled:opacity-60"
                                                            >
                                                                Luu
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={cancelEdit}
                                                                disabled={submitting}
                                                                className="rounded-xl border border-orange-100 px-3 py-2 text-sm font-medium text-orange-700 transition hover:bg-orange-50 disabled:opacity-60"
                                                            >
                                                                Huy
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => startEdit(location)}
                                                                className="inline-flex items-center gap-2 rounded-xl bg-orange-100 px-3 py-2 text-sm font-medium text-orange-700 transition hover:bg-orange-200"
                                                            >
                                                                <Pencil size={14} />
                                                                Sua
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleDelete(location.id)
                                                                }
                                                                disabled={submitting}
                                                                className="inline-flex items-center gap-2 rounded-xl bg-red-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-red-600 disabled:opacity-60"
                                                            >
                                                                <Trash2 size={14} />
                                                                Xoa
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </div>
    )
}
