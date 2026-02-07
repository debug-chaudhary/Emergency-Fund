import React, { useEffect, useRef } from 'react';

const RazorpayButton = () => {
    const containerRef = useRef(null);

    useEffect(() => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/payment-button.js';
        script.setAttribute('data-payment_button_id', 'pl_SDA1ZaKRJ11Pis');
        script.async = true;

        const form = document.createElement('form');
        form.appendChild(script);

        if (containerRef.current) {
            containerRef.current.innerHTML = ''; // Clear previous if any
            containerRef.current.appendChild(form);
        }

        return () => {
            if (containerRef.current) containerRef.current.innerHTML = '';
        }
    }, []);

    return (
        <div className="razorpay-button-container" ref={containerRef}>
            {/* Script will be injected here */}
        </div>
    );
};

export default RazorpayButton;
