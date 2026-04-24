import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    ArrowLeft,
    Clock,
    MapPin,
    Navigation,
    Plus,
    Save,
    Trash2,
} from 'lucide-react'
import { createRoute, type RouteUpsertPayload } from '../../../lib/routeApi'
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

export default function CreateTuyenPage() {
    const navigate = useNavigate()
    const [locations, setLocations] = useState<LocationDto[]>([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [form, setForm] = useState<RouteForm>(initialForm)

    useEffect(() => {
        getLocations().then((res) => setLocations(res.data))
    }, [])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    }

    const handleStopChange = (
        index: number,
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    ) => {
        setForm((prev) => {
            const newStops = [...prev.routeStops]
            newStops[index] = { ...newStops[index], [e.target.name]: e.target.value }
            return { ...prev, routeStops: newStops }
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

        if (!form.distanceKm || !form.estimatedDurationMinutes) {
            return 'Vui long nhap thong so tong quan'
        }

        for (const stop of form.routeStops) {
            if (!stop.locationId) {
                return 'Tat ca diem dung phai duoc chon'
            }

            if (
                stop.distanceFromStartKm === '' ||
                stop.estimatedTimeFromStartMinutes === ''
            ) {
                return 'Vui long nhap du km va phut cho moi diem dung'
            }
        }

        return ''
    }

    const handleSubmit = async () => {
        const err = validate()
        if (err) {
            setError(err)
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

            await createRoute(payload)
            navigate('/tuyen')
        } catch {
            setError('Co loi xay ra khi tao tuyen')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="bg-white border-b sticky top-0 z-10">
                <div className="w-full px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2 rounded-full hover:bg-gray-100 transition"
                        >
                            <ArrowLeft className="w-5 h-5 text-gray-600" />
                        </button>

                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">
                                Tao tuyen xe
                            </h1>
                            <p className="text-sm text-gray-500">
                                Thiet lap lo trinh di chuyen
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="flex items-center gap-2 
                        bg-orange-500 hover:bg-orange-600 
                        text-white px-5 py-2.5 rounded-xl 
                        shadow-md hover:shadow-lg 
                        active:scale-95 transition-all
                        focus:outline-none focus:ring-2 focus:ring-orange-300
                        disabled:opacity-50"
                    >
                        <Save className="w-4 h-4" />
                        {loading ? 'Dang luu...' : 'Luu tuyen'}
                    </button>
                </div>
            </div>

            <div className="w-full p-6 space-y-6">
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 text-red-700 rounded">
                        {error}
                    </div>
                )}

                <div className="grid md:grid-cols-3 gap-6">
                    <div className="space-y-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border">
                            <h2 className="text-sm font-bold text-gray-400 mb-4 flex gap-2 items-center">
                                <Navigation className="w-4 h-4" />
                                Lo trinh chinh
                            </h2>

                            <div className="space-y-4">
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
                                        placeholder="Km"
                                        value={form.distanceKm}
                                        onChange={handleChange}
                                        className="input"
                                    />
                                    <input
                                        type="number"
                                        min="0"
                                        name="estimatedDurationMinutes"
                                        placeholder="Phut"
                                        value={form.estimatedDurationMinutes}
                                        onChange={handleChange}
                                        className="input"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="md:col-span-2 space-y-4">
                        <div className="flex justify-between items-center">
                            <h2 className="text-sm font-bold text-gray-400 flex gap-2 items-center">
                                <MapPin className="w-4 h-4" />
                                Diem dung ({form.routeStops.length})
                            </h2>

                            <button
                                onClick={addStop}
                                className="flex items-center gap-1.5 text-orange-600 font-semibold hover:text-orange-700 active:scale-95 transition"
                            >
                                <Plus className="w-4 h-4" />
                                Them
                            </button>
                        </div>

                        {form.routeStops.map((stop, index) => (
                            <div
                                key={index}
                                className="bg-white p-5 rounded-2xl border shadow-sm"
                            >
                                <div className="flex justify-between mb-3">
                                    <span className="text-orange-600 font-bold">
                                        #{stop.stopOrder}
                                    </span>

                                    <button
                                        onClick={() => removeStop(index)}
                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    <select
                                        name="locationId"
                                        value={stop.locationId}
                                        onChange={(e) => handleStopChange(index, e)}
                                        className="input"
                                    >
                                        <option value="">Chon diem</option>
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
                                                placeholder="Vi du: 120"
                                                value={stop.distanceFromStartKm}
                                                onChange={(e) => handleStopChange(index, e)}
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
                                                placeholder="Vi du: 150"
                                                value={stop.estimatedTimeFromStartMinutes}
                                                onChange={(e) => handleStopChange(index, e)}
                                                className="input"
                                            />
                                        </label>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
