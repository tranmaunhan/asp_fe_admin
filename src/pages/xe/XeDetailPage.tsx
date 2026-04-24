import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { SeatInDetail, VehicleDetail } from '../../types'
import { getVehicleById } from '../../lib/vehicleApi'
import '../../layouts/AdminLayout.css'

const SEAT_COLORS: Record<string, { bg: string; border: string; text: string }> = {
    BED: { bg: '#d4edda', border: '#28a745', text: '#155724' },
    SEAT: { bg: '#cce5ff', border: '#4a9eff', text: '#004085' },
    VIP: { bg: '#fff3cd', border: '#ffc107', text: '#856404' },
}

function mergeCompatibleRows(rows: (SeatInDetail | null)[][]) {
    const result: (SeatInDetail | null)[][] = []
    let i = 0

    while (i < rows.length) {
        let merged = [...rows[i]]
        let j = i + 1

        while (j < rows.length) {
            const next = rows[j]
            const hasConflict = next.some(
                (seat, ci) => seat !== null && merged[ci] !== null,
            )

            if (!hasConflict) {
                merged = merged.map((seat, ci) => seat ?? next[ci])
                j++
            } else {
                break
            }
        }

        result.push(merged)
        i = j
    }

    return result
}

function buildRowMap(seats: SeatInDetail[]) {
    const maxRow = seats.reduce((max, seat) => Math.max(max, seat.rowIndex), 0)
    const maxCol = seats.reduce((max, seat) => Math.max(max, seat.colIndex), 0)
    const rawRows: (SeatInDetail | null)[][] = Array.from({ length: maxRow }, (_, row) =>
        Array.from({ length: maxCol }, (_, col) =>
            seats.find(
                (seat) => seat.rowIndex === row + 1 && seat.colIndex === col + 1,
            ) ?? null,
        ),
    )

    return { rows: mergeCompatibleRows(rawRows), maxCol }
}

function SeatCell({ seat }: { seat: SeatInDetail | null }) {
    if (!seat) {
        return <div style={{ width: 52, height: 52 }} />
    }

    const color = SEAT_COLORS[seat.seatType] ?? {
        bg: '#eee',
        border: '#ccc',
        text: '#333',
    }

    return (
        <div
            title={`${seat.seatCode} - ${seat.seatType}`}
            style={{
                width: 52,
                height: 52,
                borderRadius: 10,
                background: color.bg,
                border: `2px solid ${color.border}`,
                color: color.text,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.72rem',
                fontWeight: 700,
                lineHeight: 1.2,
                cursor: 'default',
                boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
            }}
        >
            <span>{seat.seatCode}</span>
        </div>
    )
}

function DeckMap({ seats, label }: { seats: SeatInDetail[]; label: string }) {
    const { rows, maxCol } = buildRowMap(seats)

    const aisleCol =
        Array.from({ length: maxCol }, (_, col) =>
            rows.every((row) => row[col] === null) ? col : -1,
        ).find((col) => col >= 0) ?? -1

    return (
        <div
            style={{
                border: '2px solid #c8ced4',
                borderRadius: 16,
                overflow: 'hidden',
                background: '#fff',
                minWidth: 0,
            }}
        >
            <div
                style={{
                    background: '#1a1a2e',
                    color: '#fff',
                    textAlign: 'center',
                    padding: '8px 0',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    letterSpacing: 1,
                }}
            >
                {label}
            </div>

            <div
                style={{
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                }}
            >
                {rows.map((row, rowIndex) => (
                    <div
                        key={rowIndex}
                        style={{ display: 'flex', gap: 6, alignItems: 'center' }}
                    >
                        {row.map((seat, colIndex) => (
                            <div key={colIndex}>
                                {colIndex === aisleCol ? (
                                    <div style={{ width: 24 }} />
                                ) : (
                                    <SeatCell seat={seat} />
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    )
}

export default function XeDetailPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const [detail, setDetail] = useState<VehicleDetail | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!id) {
            return
        }

        const loadDetail = async () => {
            try {
                setLoading(true)
                const res = await getVehicleById(Number(id))
                setDetail(res.data)
                setError(null)
            } catch (err) {
                const message =
                    err instanceof Error ? err.message : 'Khong tai duoc chi tiet xe'
                setError(message)
            } finally {
                setLoading(false)
            }
        }

        loadDetail()
    }, [id])

    const vehicleType = detail?.vehicleType
    const seats = detail?.seats ?? []
    const decks: { key: 'LOWER' | 'UPPER'; label: string }[] = [
        { key: 'LOWER', label: 'Tang duoi' },
        { key: 'UPPER', label: 'Tang tren' },
    ]

    return (
        <>
            <div className="page-header">
                <h1>Chi tiet xe</h1>
                <button className="btn btn-secondary" onClick={() => navigate('/xe')}>
                    Quay lai
                </button>
            </div>

            <div className="card">
                {loading && (
                    <p style={{ textAlign: 'center', padding: 40, color: '#666' }}>
                        Dang tai du lieu...
                    </p>
                )}

                {error && (
                    <p style={{ textAlign: 'center', padding: 40, color: '#dc3545' }}>
                        {error}
                    </p>
                )}

                {detail && (
                    <>
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(3,1fr)',
                                gap: 16,
                                marginBottom: 28,
                                background: '#f8f9fa',
                                borderRadius: 10,
                                padding: 20,
                            }}
                        >
                            <div>
                                <div
                                    style={{
                                        fontSize: '0.78rem',
                                        color: '#888',
                                        marginBottom: 4,
                                    }}
                                >
                                    Bien so
                                </div>
                                <strong style={{ fontSize: '1.05rem' }}>
                                    {detail.licensePlate}
                                </strong>
                            </div>

                            <div>
                                <div
                                    style={{
                                        fontSize: '0.78rem',
                                        color: '#888',
                                        marginBottom: 4,
                                    }}
                                >
                                    Hang xe
                                </div>
                                <strong>{detail.brand}</strong>
                            </div>

                            <div>
                                <div
                                    style={{
                                        fontSize: '0.78rem',
                                        color: '#888',
                                        marginBottom: 4,
                                    }}
                                >
                                    Nam san xuat
                                </div>
                                <strong>{detail.manufactureYear}</strong>
                            </div>

                            <div>
                                <div
                                    style={{
                                        fontSize: '0.78rem',
                                        color: '#888',
                                        marginBottom: 4,
                                    }}
                                >
                                    Loai xe
                                </div>
                                <strong>{vehicleType?.typeName ?? 'Chua co du lieu'}</strong>
                            </div>

                            <div>
                                <div
                                    style={{
                                        fontSize: '0.78rem',
                                        color: '#888',
                                        marginBottom: 4,
                                    }}
                                >
                                    Tong ghe
                                </div>
                                <strong>
                                    {vehicleType?.totalSeats ?? 0} ghe
                                </strong>
                            </div>

                            <div>
                                <div
                                    style={{
                                        fontSize: '0.78rem',
                                        color: '#888',
                                        marginBottom: 4,
                                    }}
                                >
                                    Trang thai
                                </div>
                                <span
                                    className={`badge ${
                                        detail.status === 'Active'
                                            ? 'badge-active'
                                            : 'badge-inactive'
                                    }`}
                                >
                                    {detail.status === 'Active' ? 'Hoat dong' : 'Bao tri'}
                                </span>
                            </div>
                        </div>

                        <h3 style={{ marginBottom: 16 }}>So do ghe</h3>

                        <div
                            style={{
                                display: 'flex',
                                gap: 24,
                                flexWrap: 'wrap',
                                alignItems: 'flex-start',
                            }}
                        >
                            {decks
                                .filter(({ key }) => seats.some((seat) => seat.deck === key))
                                .map(({ key, label }) => (
                                    <DeckMap
                                        key={key}
                                        seats={seats.filter((seat) => seat.deck === key)}
                                        label={label}
                                    />
                                ))}
                        </div>
                    </>
                )}
            </div>
        </>
    )
}
