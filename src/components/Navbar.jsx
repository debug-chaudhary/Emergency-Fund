import React from 'react'
import { Link } from 'react-router-dom'

function Navbar() {
    return (
        <nav style={{ padding: '1rem', borderBottom: '1px solid #ccc', marginBottom: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/" style={{ textDecoration: 'none', color: 'inherit', fontWeight: 'bold' }}>Home</Link>
            <Link to="/about" style={{ textDecoration: 'none', color: 'inherit', fontWeight: 'bold' }}>About</Link>
        </nav>
    )
}

export default Navbar
