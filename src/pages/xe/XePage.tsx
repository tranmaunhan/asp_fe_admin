import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Vehicle, VehicleStatus } from '../../types'
import { getVehicles } from '../../lib/vehicleApi'
import '../../layouts/AdminLayout.css'

type VehicleForm = {
    licensePlate: string
    brand: string
    manufactureYear: number
    status: VehicleStatus
}

const emptyForm: VehicleForm = {
    licensePlate: '',
    brand: '',
    manufactureYear: new Date().getFullYear(),
    status: 'Active',
}

export default function XePage() {
    const navigate = useNavigate()
    const [danhSach, setDanhSach] = useState<Vehicle[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [showModal, setShowModal] = useState(false)
    const [editing, setEditing] = useState<Vehicle | null>(null)
    const [form, setForm] = useState<VehicleForm>(emptyForm)

    useEffect(() => {
        const loadVehicles = async () => {
            try {
                setLoading(true)
                const res = await getVehicles()
                setDanhSach(res.data)
                setError(null)
            } catch (err) {
                const message =
                    err instanceof Error ? err.message : 'Khong tai duoc danh sach xe'
                setError(message)
            } finally {
                setLoading(false)
            }
        }

        loadVehicles()
    }, [])

    function openAdd() {
        setEditing(null)
        setForm(emptyForm)
        setShowModal(true)
    }

    function openEdit(xe: Vehicle) {
        setEditing(xe)
        setForm({
            licensePlate: xe.licensePlate,
            brand: xe.brand,
            manufactureYear: xe.manufactureYear,
            status: xe.status,
        })
        setShowModal(true)
    }

    function handleDelete(id: number) {
        if (confirm('Xac nhan xoa xe nay?')) {
            setDanhSach((prev) => prev.filter((vehicle) => vehicle.id !== id))
        }
    }

    function handleSubmit() {
        if (!form.licensePlate || !form.brand || form.manufactureYear <= 0) {
            return
        }

        if (editing) {
            setDanhSach((prev) =>
                prev.map((vehicle) =>
                    vehicle.id === editing.id ? { ...editing, ...form } : vehicle,
                ),
            )
        } else {
            setDanhSach((prev) => [
                ...prev,
                {
                    id: Date.now(),
                    vehicleTypeId: 0,
                    vehicleType: null,
                    ...form,
                },
            ])
        }

        setShowModal(false)
    }

    return (
        <>
            <div className="page-header">
                <h1>Quan ly xe</h1>
                <button className="btn btn-primary" onClick={openAdd}>
                    + Them xe
                </button>
            </div>

            <div className="card">
                {loading && (
                    <p style={{ textAlign: 'center', padding: 32, color: '#666' }}>
                        Dang tai danh sach...
                    </p>
                )}

                {error && (
                    <p style={{ textAlign: 'center', padding: 32, color: '#dc3545' }}>
                        Loi {error}
                    </p>
                )}

                {!loading && !error && (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>
                                        Bien so{' '}
                                        <small style={{ color: '#aaa' }}>(LicensePlate)</small>
                                    </th>
                                    <th>
                                        Hang xe <small style={{ color: '#aaa' }}>(Brand)</small>
                                    </th>
                                    <th>
                                        Nam SX{' '}
                                        <small style={{ color: '#aaa' }}>
                                            (ManufactureYear)
                                        </small>
                                    </th>
                                    <th>
                                        Trang thai{' '}
                                        <small style={{ color: '#aaa' }}>(Status)</small>
                                    </th>
                                    <th>Hanh dong</th>
                                </tr>
                            </thead>
                            <tbody>
                                {danhSach.map((xe, index) => (
                                    <tr key={xe.id} style={{ cursor: 'pointer' }}>
                                        <td>{index + 1}</td>
                                        <td>
                                            <strong>{xe.licensePlate}</strong>
                                        </td>
                                        <td>{xe.brand}</td>
                                        <td>{xe.manufactureYear}</td>
                                        <td>
                                            <span
                                                className={`badge ${
                                                    xe.status === 'Active'
                                                        ? 'badge-active'
                                                        : 'badge-inactive'
                                                }`}
                                            >
                                                {xe.status === 'Active'
                                                    ? 'Hoat dong'
                                                    : 'Bao tri'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-group">
                                                <button
                                                    className="btn btn-soft btn-sm"
                                                    onClick={() => navigate(`/xe/${xe.id}`)}
                                                >
                                                    Chi tiet
                                                </button>
                                                <button
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={() => openEdit(xe)}
                                                >
                                                    Sua
                                                </button>
                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => handleDelete(xe.id)}
                                                >
                                                    Xoa
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2>{editing ? 'Chinh sua xe' : 'Them xe moi'}</h2>

                        <div className="form-group">
                            <label>
                                Bien so <code>LicensePlate</code>
                            </label>
                            <input
                                value={form.licensePlate}
                                onChange={(e) =>
                                    setForm({ ...form, licensePlate: e.target.value })
                                }
                                placeholder="VD: 51B-123.45"
                            />
                        </div>

                        <div className="form-group">
                            <label>
                                Hang xe <code>Brand</code>
                            </label>
                            <input
                                value={form.brand}
                                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                                placeholder="VD: Thaco"
                            />
                        </div>

                        <div className="form-group">
                            <label>
                                Nam san xuat <code>ManufactureYear</code>
                            </label>
                            <input
                                type="number"
                                min={2000}
                                max={new Date().getFullYear()}
                                value={form.manufactureYear}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        manufactureYear: Number(e.target.value),
                                    })
                                }
                            />
                        </div>

                        <div className="form-group">
                            <label>
                                Trang thai <code>Status</code>
                            </label>
                            <select
                                value={form.status}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        status: e.target.value as VehicleStatus,
                                    })
                                }
                            >
                                <option value="Active">Hoat dong</option>
                                <option value="Inactive">Bao tri</option>
                            </select>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn btn-secondary"
                                onClick={() => setShowModal(false)}
                            >
                                Huy
                            </button>
                            <button className="btn btn-primary" onClick={handleSubmit}>
                                {editing ? 'Cap nhat' : 'Them moi'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
