import { NavLink, Outlet } from 'react-router-dom'
import './AdminLayout.css'

const navItems = [
    { to: '/xe', label: 'Quan ly xe' },
    { to: '/kieu-xe', label: 'Kieu xe' },
    // { to: '/so-do', label: 'So do ghe' },
    { to: '/chuyen', label: 'Quan ly chuyen' },
    { to: '/dia-diem', label: 'Dia diem' },
    { to: '/tuyen', label: 'Tuyen xe' },
]

export default function AdminLayout() {
    return (
        <div className="admin-wrapper min-h-screen antialiased">
            <aside className="sidebar">
                <div className="sidebar-logo">
                    <span className="sidebar-kicker">Orange line</span>
                    <strong>Admin Ve Xe</strong>
                    <p className="sidebar-tagline">Giao dien dieu hanh dong bo va de theo doi</p>
                </div>

                <nav className="sidebar-nav">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={({ isActive }) =>
                                'nav-item' + (isActive ? ' active' : '')
                            }
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
            </aside>

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    )
}
