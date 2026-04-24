import { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { deleteRoute, getRoutes, type RouteDto } from '../../lib/routeApi'

const getApiErrorMessage = (error: unknown) => {
    if (!axios.isAxiosError(error)) {
        return 'Xoa tuyen that bai'
    }

    const responseData = error.response?.data

    if (typeof responseData === 'string' && responseData.trim()) {
        return responseData
    }

    if (responseData && typeof responseData === 'object') {
        const title = 'title' in responseData ? responseData.title : ''
        if (typeof title === 'string' && title.trim()) {
            return title
        }

        const message = 'message' in responseData ? responseData.message : ''
        if (typeof message === 'string' && message.trim()) {
            return message
        }
    }

    return error.message || 'Xoa tuyen that bai'
}

export default function TuyenPage() {
    const [routes, setRoutes] = useState<RouteDto[]>([])
    const [error, setError] = useState('')
    const [pageLoading, setPageLoading] = useState(true)
    const [deletingId, setDeletingId] = useState<number | null>(null)
    const navigate = useNavigate()

    const fetchRoutes = async () => {
        try {
            setPageLoading(true)
            setError('')
            const res = await getRoutes()
            setRoutes(res.data)
        } catch (error) {
            setError(getApiErrorMessage(error))
        } finally {
            setPageLoading(false)
        }
    }

    const handleDelete = async (id: number) => {
        const confirmed = window.confirm('Ban co chac muon xoa tuyen nay?')
        if (!confirmed) {
            return
        }

        try {
            setDeletingId(id)
            setError('')
            await deleteRoute(id)
            setRoutes((prev) => prev.filter((route) => route.routeId !== id))
        } catch (error) {
            setError(getApiErrorMessage(error))
        } finally {
            setDeletingId(null)
        }
    }

    const formatTime = (minutes: number) => {
        const h = Math.floor(minutes / 60)
        const m = minutes % 60
        return `${h}h ${m}p`
    }

    const routePoints = (routePath: string) =>
        routePath
            .split(/->|→/)
            .map((point) => point.trim())
            .filter(Boolean)

    useEffect(() => {
        fetchRoutes()
    }, [])

    return (
        <div className="min-h-screen bg-orange-50/60 px-8 py-6">
            <div className="mb-8 flex items-center justify-between">
                <h1 className="text-3xl font-semibold text-orange-950">Quan ly tuyen xe</h1>

                <button
                    onClick={() => navigate('/tuyen/create')}
                    className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-white shadow-md transition-all duration-200 hover:bg-orange-600 hover:shadow-lg active:scale-95 focus:outline-none focus:ring-2 focus:ring-orange-300"
                >
                    <Plus size={18} />
                    Them tuyen
                </button>
            </div>

            {error && (
                <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
                    {error}
                </div>
            )}

            {pageLoading ? (
                <div className="rounded-2xl border border-orange-100 bg-white p-6 text-orange-700/70 shadow-[0_18px_45px_rgba(194,65,12,0.08)]">
                    Dang tai danh sach tuyen...
                </div>
            ) : (
                <div className="grid gap-6">
                    {routes.length > 0 ? (
                        routes.map((route) => (
                            <div
                                key={route.routeId}
                                className="rounded-2xl border border-orange-100 bg-white p-6 shadow-[0_18px_45px_rgba(194,65,12,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_24px_55px_rgba(194,65,12,0.12)]"
                            >
                                <div className="mb-4 flex items-start justify-between">
                                    <div>
                                        <h2 className="text-lg font-semibold text-orange-950">
                                            {route.origin}
                                            <span className="mx-2 text-orange-300">{'->'}</span>
                                            {route.destination}
                                        </h2>
                                        <p className="text-sm text-orange-700/55">
                                            ID: {route.routeId}
                                        </p>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() =>
                                                navigate(`/tuyen/edit/${route.routeId}`)
                                            }
                                            className="rounded-lg bg-orange-100 px-3 py-1.5 text-sm text-orange-700 transition-all hover:bg-orange-200 active:scale-95"
                                        >
                                            Sua
                                        </button>

                                        <button
                                            onClick={() => handleDelete(route.routeId)}
                                            disabled={deletingId === route.routeId}
                                            className="rounded-lg bg-red-500 px-3 py-1.5 text-sm text-white shadow-sm transition-all hover:bg-red-600 hover:shadow-md active:scale-95 disabled:opacity-60"
                                        >
                                            {deletingId === route.routeId ? 'Dang xoa...' : 'Xoa'}
                                        </button>
                                    </div>
                                </div>

                                <div className="mb-4 grid grid-cols-3 gap-4 text-sm">
                                    <div className="rounded-xl bg-orange-50/70 p-3">
                                        <p className="text-orange-700/60">Quang duong</p>
                                        <p className="font-semibold text-orange-950">
                                            {route.distanceKm} km
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-orange-50/70 p-3">
                                        <p className="text-orange-700/60">Thoi gian</p>
                                        <p className="font-semibold text-orange-950">
                                            {formatTime(route.estimatedDurationMinutes)}
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-orange-50/70 p-3">
                                        <p className="text-orange-700/60">Diem dung</p>
                                        <p className="font-semibold text-orange-950">
                                            {routePoints(route.routePath).length} diem
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <p className="mb-2 text-sm text-orange-700/60">Lo trinh</p>

                                    <div className="flex flex-wrap gap-2">
                                        {routePoints(route.routePath).map((point, index) => (
                                                <span
                                                    key={index}
                                                    className="rounded-full bg-orange-50 px-3 py-1 text-xs text-orange-700"
                                                >
                                                    {point.trim()}
                                                </span>
                                            ))}
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="py-10 text-center text-orange-700/60">
                            Khong co du lieu
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
