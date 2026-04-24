// import { useState } from 'react'
// import type { SeatTemplate, SeatType, VehicleType } from '../../types'
// import '../../layouts/AdminLayout.css'

// // Mock VehicleTypes — dùng để chọn kiểu xe xem sơ đồ
// // Khi tích hợp API: fetch('/api/vehicle-types')
// const mockVehicleTypes: VehicleType[] = [
//     { id: 1, typeName: 'Ghế ngồi 45 chỗ', totalSeats: 45 },
//     { id: 2, typeName: 'Giường nằm 40 chỗ', totalSeats: 40 },
//     { id: 3, typeName: 'Limousine 34 chỗ', totalSeats: 34 },
// ]

// // Mock SeatTemplates — mỗi phần tử = 1 hàng trong bảng SeatTemplates
// // Khi tích hợp API: fetch('/api/seat-templates?vehicleTypeId=X')
// const mockSeats: SeatTemplate[] = [
//     // VehicleType 1 — Ghế ngồi 45 chỗ (9 hàng × 5 cột, cột 3 là lối đi)
//     ...Array.from({ length: 9 }, (_, row) =>
//         [1, 2, 3, 4, 5].map((col) => ({
//             id: row * 5 + col,
//             vehicleTypeId: 1,
//             seatCode: col === 3 ? '' : `${String.fromCharCode(65 + row)}${col}`,
//             rowIndex: row + 1,
//             colIndex: col,
//             deck: 1,
//             seatType: (col === 3 ? 'Aisle' : 'Normal') as SeatType,
//         }))
//     ).flat(),

//     // VehicleType 2 — Giường nằm 40 chỗ (10 hàng × 4 cột, deck 1)
//     ...Array.from({ length: 10 }, (_, row) =>
//         [1, 2, 3, 4].map((col) => ({
//             id: 100 + row * 4 + col,
//             vehicleTypeId: 2,
//             seatCode: `T1-${String.fromCharCode(65 + row)}${col}`,
//             rowIndex: row + 1,
//             colIndex: col,
//             deck: 1,
//             seatType: 'Normal' as SeatType,
//         }))
//     ).flat(),
// ]

// const SEAT_TYPE_COLORS: Record<SeatType, { bg: string; border: string; text: string }> = {
//     Normal: { bg: '#d4edda', border: '#c3e6cb', text: '#155724' },
//     VIP: { bg: '#fff3cd', border: '#ffc107', text: '#856404' },
//     Aisle: { bg: 'transparent', border: '#dee2e6', text: '#aaa' },
// }

// type SeatForm = {
//     seatCode: string
//     rowIndex: number
//     colIndex: number
//     deck: number
//     seatType: SeatType
// }
// const emptyForm: SeatForm = { seatCode: '', rowIndex: 1, colIndex: 1, deck: 1, seatType: 'Normal' }

// export default function SoDoPage() {
//     const [seats, setSeats] = useState<SeatTemplate[]>(mockSeats)
//     const [selectedTypeId, setSelectedTypeId] = useState<number>(mockVehicleTypes[0]?.id ?? 0)
//     const [selectedDeck, setSelectedDeck] = useState<number>(1)
//     const [showModal, setShowModal] = useState(false)
//     const [editing, setEditing] = useState<SeatTemplate | null>(null)
//     const [form, setForm] = useState<SeatForm>(emptyForm)

//     const currentSeats = seats.filter((s) => s.vehicleTypeId === selectedTypeId && s.deck === selectedDeck)
//     const selectedType = mockVehicleTypes.find((t) => t.id === selectedTypeId)
//     const maxRow = currentSeats.reduce((m, s) => Math.max(m, s.rowIndex), 0)
//     const maxCol = currentSeats.reduce((m, s) => Math.max(m, s.colIndex), 0)
//     const allDecks = [...new Set(seats.filter((s) => s.vehicleTypeId === selectedTypeId).map((s) => s.deck))].sort()

//     const grid: (SeatTemplate | null)[][] = Array.from({ length: maxRow }, (_, r) =>
//         Array.from({ length: maxCol }, (_, c) =>
//             currentSeats.find((s) => s.rowIndex === r + 1 && s.colIndex === c + 1) ?? null
//         )
//     )

//     function openAdd() {
//         setEditing(null)
//         setForm({ ...emptyForm, deck: selectedDeck })
//         setShowModal(true)
//     }

//     function openEdit(seat: SeatTemplate) {
//         setEditing(seat)
//         setForm({ seatCode: seat.seatCode, rowIndex: seat.rowIndex, colIndex: seat.colIndex, deck: seat.deck, seatType: seat.seatType })
//         setShowModal(true)
//     }

//     function handleDelete(id: number) {
//         if (confirm('Xác nhận xóa ghế này?')) {
//             setSeats((prev) => prev.filter((s) => s.id !== id))
//         }
//     }

//     function handleSubmit() {
//         if (form.rowIndex <= 0 || form.colIndex <= 0) return
//         if (editing) {
//             setSeats((prev) => prev.map((s) => (s.id === editing.id ? { ...editing, ...form } : s)))
//         } else {
//             setSeats((prev) => [...prev, { id: Date.now(), vehicleTypeId: selectedTypeId, ...form }])
//         }
//         setShowModal(false)
//     }

//     return (
//         <>
//             <div className="page-header">
//                 <h1>🗺️ Quản Lý Sơ Đồ Ghế</h1>
//                 <button className="btn btn-primary" onClick={openAdd}>+ Thêm Ghế</button>
//             </div>

//             {/* Bộ lọc kiểu xe + tầng */}
//             <div className="card" style={{ marginBottom: 20, padding: '16px 24px' }}>
//                 <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
//                     <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
//                         <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Kiểu Xe <code style={{ fontWeight: 400 }}>(VehicleTypeId)</code>:</label>
//                         <select
//                             value={selectedTypeId}
//                             onChange={(e) => { setSelectedTypeId(Number(e.target.value)); setSelectedDeck(1) }}
//                             style={{ padding: '8px 12px', borderRadius: 8, border: '1.5px solid #dee2e6', fontSize: '0.9rem' }}
//                         >
//                             {mockVehicleTypes.map((t) => (
//                                 <option key={t.id} value={t.id}>{t.typeName}</option>
//                             ))}
//                         </select>
//                     </div>

//                     {allDecks.length > 1 && (
//                         <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
//                             <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Tầng <code style={{ fontWeight: 400 }}>(Deck)</code>:</label>
//                             {allDecks.map((d) => (
//                                 <button
//                                     key={d}
//                                     onClick={() => setSelectedDeck(d)}
//                                     className="btn btn-sm"
//                                     style={{ background: selectedDeck === d ? '#e94560' : '#f0f2f5', color: selectedDeck === d ? '#fff' : '#333' }}
//                                 >
//                                     Tầng {d}
//                                 </button>
//                             ))}
//                         </div>
//                     )}

//                     <span style={{ color: '#666', fontSize: '0.85rem' }}>
//                         {currentSeats.filter((s) => s.seatType !== 'Aisle').length} ghế — {maxRow} hàng × {maxCol} cột
//                     </span>
//                 </div>
//             </div>

//             <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20, alignItems: 'start' }}>
//                 {/* Sơ đồ ghế trực quan */}
//                 <div className="card">
//                     <div style={{ marginBottom: 14, fontWeight: 600 }}>
//                         {selectedType?.typeName}{allDecks.length > 1 ? ` — Tầng ${selectedDeck}` : ''}
//                     </div>

//                     <div style={{ textAlign: 'center', padding: '6px 0', marginBottom: 10, background: '#f0f2f5', borderRadius: 8, fontSize: '0.78rem', color: '#666', fontWeight: 600, width: maxCol * 52 + 'px' }}>
//                         ▲ ĐẦU XE
//                     </div>

//                     <div className="seat-grid" style={{ gridTemplateColumns: `repeat(${maxCol}, 44px)` }}>
//                         {grid.flat().map((seat, idx) =>
//                             seat ? (
//                                 <div
//                                     key={seat.id}
//                                     className="seat"
//                                     style={{
//                                         background: SEAT_TYPE_COLORS[seat.seatType].bg,
//                                         color: SEAT_TYPE_COLORS[seat.seatType].text,
//                                         border: `2px ${seat.seatType === 'Aisle' ? 'dashed' : 'solid'} ${SEAT_TYPE_COLORS[seat.seatType].border}`,
//                                         cursor: seat.seatType === 'Aisle' ? 'default' : 'pointer',
//                                     }}
//                                     title={seat.seatType !== 'Aisle' ? `${seat.seatCode} (${seat.seatType})` : 'Lối đi'}
//                                     onClick={() => seat.seatType !== 'Aisle' && openEdit(seat)}
//                                 >
//                                     {seat.seatType !== 'Aisle' ? seat.seatCode : ''}
//                                 </div>
//                             ) : (
//                                 <div key={idx} className="seat empty" />
//                             )
//                         )}
//                     </div>

//                     <div style={{ textAlign: 'center', padding: '6px 0', marginTop: 10, background: '#f0f2f5', borderRadius: 8, fontSize: '0.78rem', color: '#666', fontWeight: 600, width: maxCol * 52 + 'px' }}>
//                         ▼ ĐUÔI XE
//                     </div>

//                     <div style={{ display: 'flex', gap: 16, marginTop: 16, flexWrap: 'wrap' }}>
//                         {(Object.entries(SEAT_TYPE_COLORS) as [SeatType, { bg: string; border: string; text: string }][]).map(([type, c]) => (
//                             <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem' }}>
//                                 <div style={{ width: 18, height: 18, borderRadius: 4, background: c.bg, border: `2px ${type === 'Aisle' ? 'dashed' : 'solid'} ${c.border}` }} />
//                                 <span>{type === 'Normal' ? 'Normal' : type === 'VIP' ? 'VIP' : 'Aisle (lối đi)'}</span>
//                             </div>
//                         ))}
//                     </div>
//                 </div>

//                 {/* Bảng danh sách ghế */}
//                 <div className="card">
//                     <div style={{ fontWeight: 600, marginBottom: 12 }}>
//                         Danh sách ({currentSeats.length} ghế)
//                     </div>
//                     <div className="table-wrapper" style={{ maxHeight: 480, overflowY: 'auto' }}>
//                         <table>
//                             <thead>
//                                 <tr>
//                                     <th>SeatCode</th>
//                                     <th>Row / Col</th>
//                                     <th>SeatType</th>
//                                     <th></th>
//                                 </tr>
//                             </thead>
//                             <tbody>
//                                 {currentSeats.map((s) => (
//                                     <tr key={s.id}>
//                                         <td><strong>{s.seatCode || <em style={{ color: '#aaa' }}>—</em>}</strong></td>
//                                         <td style={{ color: '#666', fontSize: '0.82rem' }}>R{s.rowIndex} / C{s.colIndex}</td>
//                                         <td>
//                                             <span className="badge" style={{ background: SEAT_TYPE_COLORS[s.seatType].bg, color: SEAT_TYPE_COLORS[s.seatType].text, border: `1px solid ${SEAT_TYPE_COLORS[s.seatType].border}` }}>
//                                                 {s.seatType}
//                                             </span>
//                                         </td>
//                                         <td>
//                                             <div className="action-group">
//                                                 <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>Sửa</button>
//                                                 <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>Xóa</button>
//                                             </div>
//                                         </td>
//                                     </tr>
//                                 ))}
//                             </tbody>
//                         </table>
//                     </div>
//                 </div>
//             </div>

//             {showModal && (
//                 <div className="modal-overlay" onClick={() => setShowModal(false)}>
//                     <div className="modal" onClick={(e) => e.stopPropagation()}>
//                         <h2>{editing ? 'Chỉnh Sửa Ghế' : 'Thêm Ghế Mới'}</h2>
//                         <p style={{ fontSize: '0.82rem', color: '#888', marginBottom: 16 }}>
//                             Kiểu xe: <strong>{selectedType?.typeName}</strong>
//                         </p>

//                         <div className="form-group">
//                             <label>Mã Ghế <code>SeatCode</code></label>
//                             <input
//                                 value={form.seatCode}
//                                 onChange={(e) => setForm({ ...form, seatCode: e.target.value })}
//                                 placeholder="VD: A1, B3 — để trống nếu là lối đi"
//                             />
//                         </div>

//                         <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
//                             <div className="form-group">
//                                 <label>Hàng <code>RowIndex</code></label>
//                                 <input type="number" min={1} value={form.rowIndex}
//                                     onChange={(e) => setForm({ ...form, rowIndex: Number(e.target.value) })} />
//                             </div>
//                             <div className="form-group">
//                                 <label>Cột <code>ColIndex</code></label>
//                                 <input type="number" min={1} value={form.colIndex}
//                                     onChange={(e) => setForm({ ...form, colIndex: Number(e.target.value) })} />
//                             </div>
//                             <div className="form-group">
//                                 <label>Tầng <code>Deck</code></label>
//                                 <input type="number" min={1} max={2} value={form.deck}
//                                     onChange={(e) => setForm({ ...form, deck: Number(e.target.value) })} />
//                             </div>
//                         </div>

//                         <div className="form-group">
//                             <label>Loại Ghế <code>SeatType</code></label>
//                             <select value={form.seatType} onChange={(e) => setForm({ ...form, seatType: e.target.value as SeatType })}>
//                                 <option value="Normal">Normal — Ghế thường</option>
//                                 <option value="VIP">VIP — Ghế VIP</option>
//                                 <option value="Aisle">Aisle — Lối đi</option>
//                             </select>
//                         </div>

//                         <div className="modal-footer">
//                             <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
//                             <button className="btn btn-primary" onClick={handleSubmit}>
//                                 {editing ? 'Cập Nhật' : 'Thêm Mới'}
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}
//         </>
//     )
// }

