import React from 'react'
import '../App.css' // Reuse existing styles for now

function About() {
    return (
        <div className="about-container" style={{ padding: '2rem', textAlign: 'left', maxWidth: '800px', margin: '0 auto' }}>
            <h1>About Global Fund App</h1>

            <section style={{ marginBottom: '2rem' }}>
                <h2>Why to use?</h2>
                <p>
                    The Global Fund App is designed to streamline the process of managing and tracking emergency funds.
                    It provides a transparent, efficient, and user-friendly interface for both contributors and administrators.
                </p>
                <ul>
                    <li><strong>transparency:</strong> Real-time tracking of funds.</li>
                    <li><strong>Efficiency:</strong> Quick allocation of resources.</li>
                    <li><strong>Accessibility:</strong> Easy-to-use interface for all users.</li>
                </ul>
            </section>

            <section>
                <h2>How to use?</h2>
                <ol>
                    <li><strong>Navigate:</strong> Use the navigation bar to move between the Home and About pages.</li>
                    <li><strong>Explore:</strong> Check the Home page for the latest updates and fund status.</li>
                    <li><strong>Contribute:</strong> (Coming soon) Securely donate to the fund.</li>
                    <li><strong>Monitor:</strong> Watch how the funds are being utilized in real-time.</li>
                </ol>
            </section>
        </div>
    )
}

export default About
