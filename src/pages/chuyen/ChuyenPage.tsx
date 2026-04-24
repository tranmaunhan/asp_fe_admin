import { useEffect, useState } from 'react'
import axios from 'axios'
import {
    BusFront,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Plus,
    RefreshCw,
    Route,
} from 'lucide-react'
import { getRoutes, type RouteDto } from '../../lib/routeApi'
import { getVehicles } from '../../lib/vehicleApi'
import type { Vehicle } from '../../types'
import { createTrip, getTripsByDate, type TripRouteDto } from '../../lib/tripApi'

const getTodayValue = () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = `${now.getMonth() + 1}`.padStart(2, '0')
    const day = `${now.getDate()}`.padStart(2, '0')
    return `${year}-${month}-${day}`
}

const shiftDate = (dateValue: string, amount: number) => {
    const date = new Date(`${dateValue}T00:00:00`)
    date.setDate(date.getDate() + amount)

    const year = date.getFullYear()
    const month = `${date.getMonth() + 1}`.padStart(2, '0')
    const day = `${date.getDate()}`.padStart(2, '0')
    return `${year}-${month}-${day}`
}

const formatDisplayDate = (dateValue: string) =>
    new Intl.DateTimeFormat('vi-VN', {
        weekday: 'long',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(new Date(`${dateValue}T00:00:00`))

const formatDepartureTime = (value: string) =>
    new Intl.DateTimeFormat('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(new Date(value))

const getDefaultDepartureTime = (dateValue: string) => `${dateValue}T08:00`

const getApiErrorMessage = (error: unknown) => {
    if (!axios.isAxiosError(error)) {
        return 'Khong tai duoc danh sach chuyen xe'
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

    return error.message || 'Khong tai duoc danh sach chuyen xe'
}

type TripCreateForm = {
    routeId: string
    vehicleId: string
    departureTime: string
}

export default function ChuyenPage() {
    const [selectedDate, setSelectedDate] = useState(getTodayValue)
    const [trips, setTrips] = useState<TripRouteDto[]>([])
    const [routes, setRoutes] = useState<RouteDto[]>([])
    const [vehicles, setVehicles] = useState<Vehicle[]>([])
    const [loading, setLoading] = useState(true)
    const [referenceLoading, setReferenceLoading] = useState(true)
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [submitLoading, setSubmitLoading] = useState(false)
    const [error, setError] = useState('')
    const [referenceError, setReferenceError] = useState('')
    const [submitError, setSubmitError] = useState('')
    const [form, setForm] = useState<TripCreateForm>({
        routeId: '',
        vehicleId: '',
        departureTime: getDefaultDepartureTime(getTodayValue()),
    })

    const activeVehicles = vehicles.filter((vehicle) => vehicle.status === 'Active')
    const selectedRoute = routes.find((route) => route.routeId === Number(form.routeId))
    const selectedVehicle = activeVehicles.find(
        (vehicle) => vehicle.id === Number(form.vehicleId),
    )

    const loadTrips = async (date: string) => {
        try {
            setLoading(true)
            setError('')
            const response = await getTripsByDate(date)
            setTrips(response.data)
        } catch (error) {
            setTrips([])
            setError(getApiErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    const loadReferenceData = async () => {
        try {
            setReferenceLoading(true)
            setReferenceError('')
            const [routesResponse, vehiclesResponse] = await Promise.all([
                getRoutes(),
                getVehicles(),
            ])
            setRoutes(routesResponse.data)
            setVehicles(vehiclesResponse.data)
        } catch (error) {
            setReferenceError(getApiErrorMessage(error))
        } finally {
            setReferenceLoading(false)
        }
    }

    const openCreateModal = async () => {
        setSubmitError('')
        setForm({
            routeId: '',
            vehicleId: '',
            departureTime: getDefaultDepartureTime(selectedDate),
        })
        setShowCreateModal(true)

        if (!routes.length || !vehicles.length) {
            await loadReferenceData()
        }
    }

    const closeCreateModal = () => {
        if (submitLoading) {
            return
        }

        setShowCreateModal(false)
        setSubmitError('')
    }

    const handleCreateTrip = async () => {
        if (!form.routeId) {
            setSubmitError('Vui long chon tuyen xe')
            return
        }

        if (!form.vehicleId) {
            setSubmitError('Vui long chon xe')
            return
        }

        if (!form.departureTime) {
            setSubmitError('Vui long chon gio khoi hanh')
            return
        }

        try {
            setSubmitLoading(true)
            setSubmitError('')

            await createTrip({
                routeId: Number(form.routeId),
                vehicleId: Number(form.vehicleId),
                departureTime: new Date(form.departureTime).toISOString(),
                status: 'Scheduled',
            })

            const createdDate = form.departureTime.slice(0, 10)
            setShowCreateModal(false)

            if (createdDate !== selectedDate) {
                setSelectedDate(createdDate)
            } else {
                await loadTrips(createdDate)
            }
        } catch (error) {
            setSubmitError(getApiErrorMessage(error))
        } finally {
            setSubmitLoading(false)
        }
    }

    useEffect(() => {
        loadTrips(selectedDate)
    }, [selectedDate])

    useEffect(() => {
        loadReferenceData()
    }, [])

    return (
        <>
            <div className="min-h-screen bg-orange-50/60 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl space-y-6">
                <section className="overflow-hidden rounded-[28px] bg-gradient-to-r from-orange-950 via-orange-800 to-amber-500 px-6 py-6 text-white shadow-xl sm:px-8">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-2xl">
                            <p className="mb-2 text-sm font-medium uppercase tracking-[0.28em] text-orange-100/90">
                                Dieu hanh chuyen xe
                            </p>
                            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                                Quan ly lich chay theo ngay
                            </h1>
                            <p className="mt-3 max-w-xl text-sm text-orange-100/85 sm:text-base">
                                Mac dinh hien thi chuyen xe trong ngay. Ban co the doi ngay de
                                xem lich chay cac ngay khac va theo doi nhanh so luong chuyen.
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                                <p className="text-sm text-orange-100/80">Ngay dang xem</p>
                                <p className="mt-2 text-lg font-semibold capitalize">
                                    {formatDisplayDate(selectedDate)}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                                <p className="text-sm text-orange-100/80">Tong chuyen</p>
                                <p className="mt-2 text-3xl font-semibold">{trips.length}</p>
                            </div>
                            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                                <p className="text-sm text-orange-100/80">Tuyen hoat dong</p>
                                <p className="mt-2 text-3xl font-semibold">
                                    {
                                        new Set(
                                            trips.map(
                                                (trip) =>
                                                    `${trip.route_origin}-${trip.route_destination}`,
                                            ),
                                        ).size
                                    }
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="rounded-[28px] border border-orange-100 bg-white/90 p-5 shadow-[0_18px_45px_rgba(194,65,12,0.08)] sm:p-6">
                    <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                        <div>
                            <p className="text-sm font-medium text-orange-700/70">
                                Bo loc ngay khoi hanh
                            </p>
                            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setSelectedDate((current) => shiftDate(current, -1))
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-orange-100 px-4 py-3 text-sm font-medium text-orange-900 transition hover:border-orange-200 hover:bg-orange-50"
                                >
                                    <ChevronLeft size={16} />
                                    Ngay truoc
                                </button>

                                <label className="flex min-w-[240px] items-center gap-3 rounded-xl border border-orange-100 bg-orange-50 px-4 py-3">
                                    <CalendarDays size={18} className="text-orange-500" />
                                    <input
                                        type="date"
                                        value={selectedDate}
                                        onChange={(event) => setSelectedDate(event.target.value)}
                                        className="w-full bg-transparent text-sm font-medium text-orange-950 outline-none"
                                    />
                                </label>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setSelectedDate((current) => shiftDate(current, 1))
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-orange-100 px-4 py-3 text-sm font-medium text-orange-900 transition hover:border-orange-200 hover:bg-orange-50"
                                >
                                    Ngay sau
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={openCreateModal}
                                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-orange-600"
                            >
                                <Plus size={16} />
                                Tao chuyen
                            </button>
                            <button
                                type="button"
                                onClick={() => setSelectedDate(getTodayValue())}
                                className="rounded-xl bg-orange-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-orange-900"
                            >
                                Hom nay
                            </button>
                            <button
                                type="button"
                                onClick={() => loadTrips(selectedDate)}
                                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-orange-600"
                            >
                                <RefreshCw size={16} />
                                Tai lai
                            </button>
                        </div>
                    </div>
                </section>

                {error && (
                    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <section className="rounded-[28px] border border-orange-100 bg-white shadow-[0_18px_45px_rgba(194,65,12,0.08)]">
                    <div className="flex items-center justify-between border-b border-orange-100 px-5 py-4 sm:px-6">
                        <div>
                            <h2 className="text-lg font-semibold text-orange-950">
                                Danh sach chuyen xe
                            </h2>
                            <p className="mt-1 text-sm text-orange-700/70 capitalize">
                                {formatDisplayDate(selectedDate)}
                            </p>
                        </div>

                        <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5 text-sm font-medium text-orange-700">
                            <BusFront size={16} />
                            {trips.length} chuyen
                        </div>
                    </div>

                    {loading ? (
                        <div className="px-6 py-14 text-center text-orange-700/70">
                            Dang tai danh sach chuyen xe...
                        </div>
                    ) : trips.length === 0 ? (
                        <div className="px-6 py-16 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                                <BusFront size={24} />
                            </div>
                            <h3 className="mt-4 text-lg font-semibold text-orange-950">
                                Khong co chuyen xe nao
                            </h3>
                            <p className="mt-2 text-sm text-orange-700/70">
                                Chua co du lieu lich chay cho ngay {formatDisplayDate(selectedDate)}.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead className="bg-orange-50/80">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-orange-700/70">
                                            Ma chuyen
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-orange-700/70">
                                            Gio khoi hanh
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-orange-700/70">
                                            Tuyen
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-orange-700/70">
                                            Bien so
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.18em] text-orange-700/70">
                                            Loai xe
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {trips.map((trip) => (
                                        <tr
                                            key={trip.trip_id}
                                            className="border-t border-orange-100"
                                        >
                                            <td className="px-6 py-4 align-top">
                                                <div className="font-semibold text-orange-950">
                                                    #{trip.trip_id}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 align-top text-sm text-orange-900/70">
                                                {formatDepartureTime(trip.departure_time)}
                                            </td>
                                            <td className="px-6 py-4 align-top">
                                                <div className="font-medium text-orange-950">
                                                    {trip.route_origin}
                                                </div>
                                                <div className="mt-1 text-sm text-orange-700/70">
                                                    Den {trip.route_destination}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 align-top">
                                                <span className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-sm font-medium text-orange-700">
                                                    {trip.license_plate}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 align-top text-sm text-orange-900/70">
                                                {trip.vehicle_type}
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

            {showCreateModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-orange-950/45 px-4 py-8 backdrop-blur-sm"
                    onClick={closeCreateModal}
                >
                    <div
                        className="w-full max-w-3xl rounded-[28px] bg-white shadow-[0_28px_70px_rgba(124,45,18,0.2)]"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="border-b border-orange-100 px-6 py-5 sm:px-8">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-sm font-medium uppercase tracking-[0.22em] text-orange-600">
                                        Tao chuyen moi
                                    </p>
                                    <h2 className="mt-2 text-2xl font-semibold text-orange-950">
                                        Lap lich chay cho xe
                                    </h2>
                                    <p className="mt-2 text-sm text-orange-700/70">
                                        Chon tuyen, xe va gio khoi hanh. Trang thai tao moi se la
                                        Scheduled.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeCreateModal}
                                    className="rounded-xl border border-orange-100 px-3 py-2 text-sm font-medium text-orange-700 transition hover:bg-orange-50"
                                >
                                    Dong
                                </button>
                            </div>
                        </div>

                        <div className="space-y-6 px-6 py-6 sm:px-8">
                            {submitError && (
                                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                    {submitError}
                                </div>
                            )}

                            {referenceError && (
                                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                                    Khong tai duoc du lieu tuyen hoac xe. Ban co the thu lai.
                                </div>
                            )}

                            <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                                <div className="space-y-5">
                                    <label className="block space-y-2">
                                        <span className="text-sm font-medium text-orange-900">
                                            Tuyen xe
                                        </span>
                                        <select
                                            value={form.routeId}
                                            onChange={(event) =>
                                                setForm((current) => ({
                                                    ...current,
                                                    routeId: event.target.value,
                                                }))
                                            }
                                            disabled={referenceLoading || submitLoading}
                                            className="w-full rounded-2xl border border-orange-100 bg-white px-4 py-3 text-sm text-orange-950 outline-none transition focus:border-orange-400"
                                        >
                                            <option value="">Chon tuyen xe</option>
                                            {routes.map((route) => (
                                            <option key={route.routeId} value={route.routeId}>
                                                    {route.origin} {'->'} {route.destination}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label className="block space-y-2">
                                        <span className="text-sm font-medium text-orange-900">
                                            Xe phuc vu
                                        </span>
                                        <select
                                            value={form.vehicleId}
                                            onChange={(event) =>
                                                setForm((current) => ({
                                                    ...current,
                                                    vehicleId: event.target.value,
                                                }))
                                            }
                                            disabled={referenceLoading || submitLoading}
                                            className="w-full rounded-2xl border border-orange-100 bg-white px-4 py-3 text-sm text-orange-950 outline-none transition focus:border-orange-400"
                                        >
                                            <option value="">Chon xe</option>
                                            {activeVehicles.map((vehicle) => (
                                                <option key={vehicle.id} value={vehicle.id}>
                                                    {vehicle.licensePlate} - {vehicle.brand}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label className="block space-y-2">
                                        <span className="text-sm font-medium text-orange-900">
                                            Gio khoi hanh
                                        </span>
                                        <input
                                            type="datetime-local"
                                            value={form.departureTime}
                                            onChange={(event) =>
                                                setForm((current) => ({
                                                    ...current,
                                                    departureTime: event.target.value,
                                                }))
                                            }
                                            disabled={submitLoading}
                                            className="w-full rounded-2xl border border-orange-100 bg-white px-4 py-3 text-sm text-orange-950 outline-none transition focus:border-orange-400"
                                        />
                                    </label>

                                    <div className="rounded-2xl border border-orange-100 bg-orange-50 px-4 py-3 text-sm text-orange-800">
                                        Trang thai khi tao moi: <strong>Scheduled</strong>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="rounded-3xl border border-orange-100 bg-orange-50/70 p-5">
                                        <div className="flex items-center gap-2 text-sm font-semibold text-orange-800">
                                            <Route size={16} />
                                            Thong tin tuyen
                                        </div>
                                        {selectedRoute ? (
                                            <div className="mt-4 space-y-3 text-sm text-orange-900/75">
                                                <div>
                                                    <p className="font-medium text-orange-950">
                                                        {selectedRoute.origin} {'->'}{' '}
                                                        {selectedRoute.destination}
                                                    </p>
                                                </div>
                                                <p>{selectedRoute.distanceKm} km</p>
                                                <p>
                                                    {selectedRoute.estimatedDurationMinutes} phut
                                                </p>
                                                <p className="line-clamp-4 text-orange-700/70">
                                                    {selectedRoute.routePath}
                                                </p>
                                            </div>
                                        ) : (
                                            <p className="mt-4 text-sm text-orange-700/70">
                                                Chua chon tuyen xe.
                                            </p>
                                        )}
                                    </div>

                                    <div className="rounded-3xl border border-orange-100 bg-orange-50/70 p-5">
                                        <div className="flex items-center gap-2 text-sm font-semibold text-orange-800">
                                            <BusFront size={16} />
                                            Thong tin xe
                                        </div>
                                        {selectedVehicle ? (
                                            <div className="mt-4 space-y-3 text-sm text-orange-900/75">
                                                <p className="font-medium text-orange-950">
                                                    {selectedVehicle.licensePlate}
                                                </p>
                                                <p>{selectedVehicle.brand}</p>
                                                <p>Nam san xuat: {selectedVehicle.manufactureYear}</p>
                                                <p>Trang thai: {selectedVehicle.status}</p>
                                            </div>
                                        ) : (
                                            <p className="mt-4 text-sm text-orange-700/70">
                                                Chua chon xe.
                                            </p>
                                        )}
                                    </div>

                                    <div className="rounded-3xl border border-dashed border-orange-200 bg-white p-5 text-sm text-orange-700/70">
                                        {referenceLoading
                                            ? 'Dang tai danh sach tuyen va xe...'
                                            : `Da san sang ${routes.length} tuyen va ${activeVehicles.length} xe hoat dong de lap lich.`}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t border-orange-100 px-6 py-5 sm:flex-row sm:justify-end sm:px-8">
                            <button
                                type="button"
                                onClick={closeCreateModal}
                                disabled={submitLoading}
                                className="rounded-xl border border-orange-100 px-4 py-3 text-sm font-medium text-orange-700 transition hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                Huy
                            </button>
                            <button
                                type="button"
                                onClick={handleCreateTrip}
                                disabled={submitLoading || referenceLoading}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Plus size={16} />
                                {submitLoading ? 'Dang tao chuyen...' : 'Luu chuyen moi'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
