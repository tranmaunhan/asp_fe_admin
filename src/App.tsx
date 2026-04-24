import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AdminLayout from './layouts/AdminLayout'
import XePage from './pages/xe/XePage'
import XeDetailPage from './pages/xe/XeDetailPage'
import KieuXePage from './pages/kieu-xe/KieuXePage'
// import SoDoPage from './pages/so-do/SoDoPage'
import DiaDiemPage from './pages/dia-diem/DiaDiemPage'
import TuyenPage from './pages/tuyen/TuyenPage'
import ChuyenPage from './pages/chuyen/ChuyenPage'
import CreateTuyenPage from './pages/tuyen/CreateTuyen/CreateTuyenPage'
import EditTuyenPage from './pages/tuyen/EditTuyenPage/EditTuyenPage'

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<AdminLayout />}>
                    <Route index element={<Navigate to="/xe" replace />} />
                    <Route path="xe" element={<XePage />} />
                    <Route path="xe/:id" element={<XeDetailPage />} />
                    <Route path="kieu-xe" element={<KieuXePage />} />
                    {/* <Route path="so-do" element={<SoDoPage />} /> */}
                    <Route path="dia-diem" element={<DiaDiemPage />} />
                    <Route path="tuyen" element={<TuyenPage />} />
                    <Route path="chuyen" element={<ChuyenPage />} />
                    <Route path="tuyen/create" element={<CreateTuyenPage />} />
                    <Route path="tuyen/edit/:id" element={<EditTuyenPage />} />
                </Route>
            </Routes>
        </BrowserRouter>
    )
}
