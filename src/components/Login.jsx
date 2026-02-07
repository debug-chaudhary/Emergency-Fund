import React, { useState } from 'react';

const Login = ({ setToken, setUser }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignup, setIsSignup] = useState(false);
    const [name, setName] = useState('');
    const [upiId, setUpiId] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        const action = isSignup ? 'signup' : 'login';
        const body = { action, email, password };
        if (isSignup) {
            body.name = name;
            body.upi_id = upiId;
        }

        try {
            const res = await fetch('/.netlify/functions/auth', {
                method: 'POST',
                body: JSON.stringify(body)
            });
            const data = await res.json();
            if (res.ok) {
                setToken(data.token);
                setUser(data.user);
                alert('Success!');
            } else {
                alert(data.message);
            }
        } catch (err) {
            console.error(err);
            alert('Error connecting to server');
        }
    };

    return (
        <div className="login-container">
            <h2>{isSignup ? 'Sign Up' : 'Login'}</h2>
            <form onSubmit={handleSubmit}>
                {isSignup && (
                    <>
                        <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} required />
                        <input placeholder="UPI ID" value={upiId} onChange={e => setUpiId(e.target.value)} required />
                    </>
                )}
                <input placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                <button type="submit">{isSignup ? 'Sign Up' : 'Login'}</button>
            </form>
            <button onClick={() => setIsSignup(!isSignup)}>
                Switch to {isSignup ? 'Login' : 'Sign Up'}
            </button>
        </div>
    );
};

export default Login;
