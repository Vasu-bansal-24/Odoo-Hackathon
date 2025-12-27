import React from 'react';
import './Button.css';

const Button = ({
    children,
    variant = 'primary', // 'primary', 'secondary', 'danger', 'success'
    size = 'medium', // 'small', 'medium', 'large'
    onClick,
    disabled = false,
    type = 'button',
    fullWidth = false
}) => {
    return (
        <button
            type={type}
            className={`btn btn-${variant} btn-${size} ${fullWidth ? 'btn-full-width' : ''}`}
            onClick={onClick}
            disabled={disabled}
        >
            {children}
        </button>
    );
};

export default Button;
