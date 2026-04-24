import { useState } from 'react'
import type { VehicleType } from '../../types'
import '../../layouts/AdminLayout.css'

// Mock data — ánh xạ đúng bảng VehicleTypes
// Khi tích hợp API: thay bằng useEffect → fetch('/api/vehicle-types')
const mockData: VehicleType[] = [
    { id: 1, typeName: 'Ghế ngồi 45 chỗ', totalSeats: 45 },
    { id: 2, typeName: 'Giường nằm 40 chỗ', totalSeats: 40 },
    { id: 3, typeName: 'Limousine 34 chỗ', totalSeats: 34 },
]

type VehicleTypeForm = { typeName: string; totalSeats: number }
const emptyForm: VehicleTypeForm = { typeName: '', totalSeats: 0 }

export default function KieuXePage() {
    const [danhSach, setDanhSach] = useState<VehicleType[]>(mockData)
    const [showModal, setShowModal] = useState(false)
    const [editing, setEditing] = useState<VehicleType | null>(null)
    const [form, setForm] = useState<VehicleTypeForm>(emptyForm)

    function openAdd() {
        setEditing(null)
        setForm(emptyForm)
        setShowModal(true)
    }

    function openEdit(kx: VehicleType) {
        setEditing(kx)
        setForm({ typeName: kx.typeName, totalSeats: kx.totalSeats })
        setShowModal(true)
    }

    function handleDelete(id: number) {
        if (confirm('Xác nhận xóa kiểu xe này?')) {
            setDanhSach((prev) => prev.filter((x) => x.id !== id))
        }
    }

    function handleSubmit() {
        if (!form.typeName || form.totalSeats <= 0) return
        if (editing) {
            setDanhSach((prev) =>
                prev.map((x) => (x.id === editing.id ? { ...editing, ...form } : x))
            )
        } else {
            setDanhSach((prev) => [...prev, { id: Date.now(), ...form }])
        }
        setShowModal(false)
    }

    return (
        <>
            <div className="page-header">
                <h1>🏷️ Quản Lý Kiểu Xe</h1>
                <button className="btn btn-primary" onClick={openAdd}>+ Thêm Kiểu Xe</button>
            </div>

            <div className="card">
                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>ID</th>
                                <th>Tên Kiểu Xe <small style={{ color: '#aaa' }}>(TypeName)</small></th>
                                <th>Tổng Số Ghế <small style={{ color: '#aaa' }}>(TotalSeats)</small></th>
                                <th>Hành Động</th>
                            </tr>
                        </thead>
                        <tbody>
                            {danhSach.map((kx, i) => (
                                <tr key={kx.id}>
                                    <td>{i + 1}</td>
                                    <td style={{ color: '#aaa', fontSize: '0.82rem' }}>#{kx.id}</td>
                                    <td><strong>{kx.typeName}</strong></td>
                                    <td>{kx.totalSeats} chỗ</td>
                                    <td>
                                        <div className="action-group">
                                            <button className="btn btn-secondary btn-sm" onClick={() => openEdit(kx)}>Sửa</button>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(kx.id)}>Xóa</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2>{editing ? 'Chỉnh Sửa Kiểu Xe' : 'Thêm Kiểu Xe Mới'}</h2>

                        <div className="form-group">
                            <label>Tên Kiểu Xe <code>TypeName</code></label>
                            <input
                                value={form.typeName}
                                onChange={(e) => setForm({ ...form, typeName: e.target.value })}
                                placeholder="VD: Giường nằm 40 chỗ"
                            />
                        </div>

                        <div className="form-group">
                            <label>Tổng Số Ghế <code>TotalSeats</code></label>
                            <input
                                type="number"
                                min={1}
                                value={form.totalSeats}
                                onChange={(e) => setForm({ ...form, totalSeats: Number(e.target.value) })}
                                placeholder="VD: 40"
                            />
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
                            <button className="btn btn-primary" onClick={handleSubmit}>
                                {editing ? 'Cập Nhật' : 'Thêm Mới'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
//                 </div >
//             )}
//         </>
//     )
// }
