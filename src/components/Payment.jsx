import React, { useState } from 'react';

const Payment = ({ token, user, group }) => {
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);

    const handlePayment = async () => {
        if (!amount) return alert('Please enter amount');
        setLoading(true);

        try {
            const response = await fetch('/.netlify/functions/create-order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    amount: parseFloat(amount),
                    group_id: group.id,
                    currency: 'INR'
                })
            });

            const order = await response.json();

            if (!response.ok) {
                throw new Error(order.message || 'Error creating order');
            }

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID, // Use public key here
                amount: order.amount,
                currency: order.currency,
                name: "Friend Circle Fund",
                description: "Contribution",
                order_id: order.id,
                handler: function (response) {
                    alert(`Payment Successful! Payment ID: ${response.razorpay_payment_id}`);
                    // Optionally refresh dashboard here
                },
                prefill: {
                    name: user.name,
                    email: user.email,
                    contact: user.phone || '' // Phone not in schema but useful
                },
                notes: {
                    address: "Razorpay Corporate Office"
                },
                theme: {
                    color: "#3399cc"
                }
            };

            const rzp1 = new window.Razorpay(options);
            rzp1.on('payment.failed', function (response) {
                alert(response.error.description);
            });
            rzp1.open();

        } catch (error) {
            console.error(error);
            alert('Payment initialization failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="payment-container">
            <h3>Make a Contribution</h3>
            <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount in INR"
            />
            <button onClick={handlePayment} disabled={loading}>
                {loading ? 'Processing...' : 'Pay Now'}
            </button>
        </div>
    );
};

export default Payment;
