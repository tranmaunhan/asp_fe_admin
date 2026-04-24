import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, MapPin, Navigation, Plus, Save, Trash2 } from 'lucide-react'
import {
    getRouteById,
    updateRoute,
    type RouteStopDto,
    type RouteUpsertPayload,
} from '../../../lib/routeApi'
import { getLocations } from '../../../lib/locationApi'
import type { LocationDto } from '../../../lib/locationApi'

type RouteStopForm = {
    locationId: string
    stopOrder: number
    distanceFromStartKm: string
    estimatedTimeFromStartMinutes: string
}

type RouteForm = {
    originId: string
    destinationId: string
    distanceKm: string
    estimatedDurationMinutes: string
    routeStops: RouteStopForm[]
}

const createEmptyStop = (stopOrder: number): RouteStopForm => ({
    locationId: '',
    stopOrder,
    distanceFromStartKm: '',
    estimatedTimeFromStartMinutes: '',
})

const initialForm: RouteForm = {
    originId: '',
    destinationId: '',
    distanceKm: '',
    estimatedDurationMinutes: '',
    routeStops: [createEmptyStop(1)],
}

const mapRouteStopsToForm = (routeStops?: RouteStopDto[]): RouteStopForm[] => {
    if (!routeStops || routeStops.length === 0) {
        return [createEmptyStop(1)]
    }

    return [...routeStops]
        .sort((a, b) => a.stopOrder - b.stopOrder)
        .map((stop, index) => ({
            locationId: String(stop.locationId ?? ''),
            stopOrder: index + 1,
            distanceFromStartKm: String(stop.distanceFromStartKm ?? ''),
            estimatedTimeFromStartMinutes: String(stop.estimatedTimeFromStartMinutes ?? ''),
        }))
}

const getApiErrorMessage = (error: unknown) => {
    if (!axios.isAxiosError(error)) {
        return 'Cap nhat tuyen that bai'
    }

    const responseData = error.response?.data

    if (typeof responseData === 'string' && responseData.trim()) {
        return responseData
    }

    if (responseData && typeof responseData === 'object') {
        const message = 'message' in responseData ? responseData.message : ''
        if (typeof message === 'string' && message.trim()) {
            return message
        }

        const title = 'title' in responseData ? responseData.title : ''
        if (typeof title === 'string' && title.trim()) {
            return title
        }

        const errors = 'errors' in responseData ? responseData.errors : undefined
        if (errors && typeof errors === 'object') {
            const firstError = Object.values(errors)
                .flat()
                .find((value) => typeof value === 'string' && value.trim())

            if (typeof firstError === 'string') {
                return firstError
            }
        }
    }

    return error.message || 'Cap nhat tuyen that bai'
}

export default function EditTuyenPage() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [locations, setLocations] = useState<LocationDto[]>([])
    const [form, setForm] = useState<RouteForm>(initialForm)
    const [loading, setLoading] = useState(false)
    const [pageLoading, setPageLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const routeId = Number(id)

        if (!routeId) {
            setError('Khong tim thay ma tuyen hop le')
            setPageLoading(false)
            return
        }

        const loadData = async () => {
            try {
                setPageLoading(true)
                setError('')

                const [locationsRes, routeRes] = await Promise.all([
                    getLocations(),
                    getRouteById(routeId),
                ])

                const data = routeRes.data

                setLocations(locationsRes.data)
                setForm({
                    originId: String(data.originId ?? ''),
                    destinationId: String(data.destinationId ?? ''),
                    distanceKm: String(data.distanceKm ?? ''),
                    estimatedDurationMinutes: String(data.estimatedDurationMinutes ?? ''),
                    routeStops: mapRouteStopsToForm(data.routeStops),
                })
            } catch {
                setError('Khong tai duoc thong tin tuyen')
            } finally {
                setPageLoading(false)
            }
        }

        loadData()
    }, [id])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    }

    const handleStopChange = (
        index: number,
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    ) => {
        setForm((prev) => {
            const updated = [...prev.routeStops]
            updated[index] = { ...updated[index], [e.target.name]: e.target.value }
            return { ...prev, routeStops: updated }
        })
    }

    const addStop = () => {
        setForm((prev) => ({
            ...prev,
            routeStops: [...prev.routeStops, createEmptyStop(prev.routeStops.length + 1)],
        }))
    }

    const removeStop = (index: number) => {
        setForm((prev) => ({
            ...prev,
            routeStops: prev.routeStops
                .filter((_, i) => i !== index)
                .map((stop, i) => ({ ...stop, stopOrder: i + 1 })),
        }))
    }

    const validate = () => {
        if (!form.originId || !form.destinationId) {
            return 'Vui long chon diem di va diem den'
        }

        if (form.originId === form.destinationId) {
            return 'Diem di va diem den khong duoc trung nhau'
        }

        if (form.distanceKm === '' || form.estimatedDurationMinutes === '') {
            return 'Vui long nhap tong quang duong va thoi gian'
        }

        if (Number(form.distanceKm) < 0 || Number(form.estimatedDurationMinutes) < 0) {
            return 'Thong so tong quan khong duoc am'
        }

        if (form.routeStops.length === 0) {
            return 'Vui long them it nhat mot diem dung'
        }

        for (const stop of form.routeStops) {
            if (!stop.locationId) {
                return 'Tat ca diem dung phai duoc chon dia diem'
            }

            if (
                stop.distanceFromStartKm === '' ||
                stop.estimatedTimeFromStartMinutes === ''
            ) {
                return 'Moi diem dung can co quang duong va thoi gian tu diem xuat phat'
            }

            if (
                Number(stop.distanceFromStartKm) < 0 ||
                Number(stop.estimatedTimeFromStartMinutes) < 0
            ) {
                return 'Thong tin diem dung khong duoc am'
            }
        }

        const firstStop = form.routeStops[0]
        const lastStop = form.routeStops[form.routeStops.length - 1]

        if (Number(firstStop.locationId) !== Number(form.originId)) {
            return 'Điểm đầu tiên của lộ trình phải là điểm bắt đầu'
        }

        if (Number(lastStop.locationId) !== Number(form.destinationId)) {
            return 'Điểm cuối của lộ trình phải là điểm kết thúc'
        }

        return ''
    }

    const handleSubmit = async () => {
        if (!id) {
            setError('Khong tim thay ma tuyen')
            return
        }

        const validationError = validate()
        if (validationError) {
            setError(validationError)
            return
        }

        try {
            setLoading(true)
            setError('')

            const payload: RouteUpsertPayload = {
                originId: Number(form.originId),
                destinationId: Number(form.destinationId),
                distanceKm: Number(form.distanceKm),
                estimatedDurationMinutes: Number(form.estimatedDurationMinutes),
                routeStops: form.routeStops.map((stop, index) => ({
                    locationId: Number(stop.locationId),
                    stopOrder: index + 1,
                    distanceFromStartKm: Number(stop.distanceFromStartKm),
                    estimatedTimeFromStartMinutes: Number(
                        stop.estimatedTimeFromStartMinutes,
                    ),
                })),
            }

            console.log('[EditTuyenPage] PUT /Routes payload', {
                routeId: Number(id),
                payload,
            })

            await updateRoute(Number(id), payload)
            navigate('/tuyen')
        } catch (error) {
            if (axios.isAxiosError(error)) {
                console.error('[EditTuyenPage] PUT /Routes failed', {
                    routeId: Number(id),
                    status: error.response?.status,
                    statusText: error.response?.statusText,
                    responseData: error.response?.data,
                    payload: error.config?.data,
                })
            } else {
                console.error('[EditTuyenPage] PUT /Routes unexpected error', error)
            }

            setError(getApiErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="bg-white border-b">
                <div className="w-full px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2 hover:bg-gray-100 rounded-full"
                        >
                            <ArrowLeft />
                        </button>

                        <div>
                            <h1 className="text-xl font-bold text-gray-800">
                                Cap nhat tuyen #{id}
                            </h1>
                            <p className="text-sm text-gray-400">
                                Chinh sua thong tin lo trinh va diem dung
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={() => navigate('/tuyen')}
                            className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300"
                        >
                            Huy
                        </button>

                        <button
                            onClick={handleSubmit}
                            disabled={loading || pageLoading}
                            className="flex items-center gap-2 
                            bg-orange-500 hover:bg-orange-600 
                            text-white px-5 py-2.5 rounded-xl 
                            shadow-md hover:shadow-lg 
                            active:scale-95 transition disabled:opacity-60"
                        >
                            <Save className="w-4 h-4" />
                            {loading ? 'Dang luu...' : 'Cap nhat'}
                        </button>
                    </div>
                </div>
            </div>

            <div className="w-full p-6 space-y-6">
                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded">
                        {error}
                    </div>
                )}

                {pageLoading ? (
                    <div className="bg-white rounded-2xl border p-6 text-gray-500">
                        Dang tai du lieu tuyen...
                    </div>
                ) : (
                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border space-y-4">
                            <h2 className="text-sm font-bold text-gray-400 flex items-center gap-2">
                                <Navigation className="w-4 h-4" />
                                Thong tin tuyen
                            </h2>

                            <select
                                name="originId"
                                value={form.originId}
                                onChange={handleChange}
                                className="input"
                            >
                                <option value="">Chon diem di</option>
                                {locations.map((location) => (
                                    <option key={location.id} value={location.id}>
                                        {location.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                name="destinationId"
                                value={form.destinationId}
                                onChange={handleChange}
                                className="input"
                            >
                                <option value="">Chon diem den</option>
                                {locations.map((location) => (
                                    <option key={location.id} value={location.id}>
                                        {location.name}
                                    </option>
                                ))}
                            </select>

                            <div className="grid grid-cols-2 gap-3">
                                <input
                                    type="number"
                                    min="0"
                                    name="distanceKm"
                                    value={form.distanceKm}
                                    onChange={handleChange}
                                    placeholder="Tong km"
                                    className="input"
                                />
                                <input
                                    type="number"
                                    min="0"
                                    name="estimatedDurationMinutes"
                                    value={form.estimatedDurationMinutes}
                                    onChange={handleChange}
                                    placeholder="Tong phut"
                                    className="input"
                                />
                            </div>
                        </div>

                        <div className="md:col-span-2 space-y-4">
                            <div className="flex justify-between items-center">
                                <h2 className="text-sm font-bold text-gray-400 flex items-center gap-2">
                                    <MapPin className="w-4 h-4" />
                                    Diem dung ({form.routeStops.length})
                                </h2>

                                <button
                                    onClick={addStop}
                                    className="text-orange-600 font-semibold flex items-center gap-1 hover:text-orange-700"
                                >
                                    <Plus className="w-4 h-4" />
                                    Them
                                </button>
                            </div>

                            {form.routeStops.map((stop, index) => (
                                <div key={index} className="bg-white p-4 rounded-xl border">
                                    <div className="flex justify-between items-center mb-3">
                                        <span className="text-orange-500 font-bold">
                                            #{stop.stopOrder}
                                        </span>

                                        <button
                                            onClick={() => removeStop(index)}
                                            className="text-gray-400 hover:text-red-500"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>

                                    <div className="space-y-3">
                                        <select
                                            name="locationId"
                                            value={stop.locationId}
                                            onChange={(e) => handleStopChange(index, e)}
                                            className="input"
                                        >
                                            <option value="">Chon diem dung</option>
                                            {locations.map((location) => (
                                                <option key={location.id} value={location.id}>
                                                    {location.name}
                                                </option>
                                            ))}
                                        </select>

                                        <div className="grid md:grid-cols-2 gap-3">
                                            <label className="space-y-1 block">
                                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                                    <Navigation className="w-3.5 h-3.5" />
                                                    Km tu diem bat dau
                                                </span>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    name="distanceFromStartKm"
                                                    value={stop.distanceFromStartKm}
                                                    onChange={(e) => handleStopChange(index, e)}
                                                    placeholder="Vi du: 120"
                                                    className="input"
                                                />
                                            </label>

                                            <label className="space-y-1 block">
                                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    Phut tu diem bat dau
                                                </span>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    name="estimatedTimeFromStartMinutes"
                                                    value={stop.estimatedTimeFromStartMinutes}
                                                    onChange={(e) => handleStopChange(index, e)}
                                                    placeholder="Vi du: 150"
                                                    className="input"
                                                />
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
