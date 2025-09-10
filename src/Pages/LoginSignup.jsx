import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { login, register } from '../store/slices/authSlice';
import './LoginSignup.css';

const LoginSignup = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [isSeller, setIsSeller] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        address: '',
        shopName: '',
        shopDescription: '',
    });
    const [errors, setErrors] = useState({});
    const [passwordStrength, setPasswordStrength] = useState('weak');
    const [showPassword, setShowPassword] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user, isError, message } = useSelector((state) => state.auth);

    useEffect(() => {
        if (user) {
            if (user.role === 'admin') {
                navigate('/admin');
            } else if (user.role === 'seller') {
                navigate('/seller');
            } else {
                navigate('/');
            }
        }
    }, [user, navigate]);

    const validateEmail = (email) => {
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(email);
    };

    const validatePassword = (password) => {
        const minLength = 8;
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
        
        if (password.length < minLength) return false;
        if (!hasUpperCase) return false;
        if (!hasLowerCase) return false;
        if (!hasNumbers) return false;
        if (!hasSpecialChar) return false;
        
        return true;
    };

    const validatePhone = (phone) => {
        const phoneRegex = /^\+?[1-9]\d{9,14}$/;
        return phoneRegex.test(phone);
    };

    const validateName = (name) => {
        const nameRegex = /^[a-zA-Z\s]{2,50}$/;
        return nameRegex.test(name);
    };

    const validateAddress = (address) => {
        return address.length >= 5 && address.length <= 200;
    };

    const validateShopName = (name) => {
        return name.length >= 3 && name.length <= 50;
    };

    const validateShopDescription = (description) => {
        return description.length <= 500;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }

        // Real-time validation
        if (name === 'email' && value && !validateEmail(value)) {
            setErrors(prev => ({
                ...prev,
                email: 'Please enter a valid email address'
            }));
        }

        if (name === 'password') {
            checkPasswordStrength(value);
            if (value && !validatePassword(value)) {
                setErrors(prev => ({
                    ...prev,
                    password: 'Password must be at least 8 characters long and contain uppercase, lowercase, number and special character'
                }));
            }
        }

        if (name === 'confirmPassword' && value && value !== formData.password) {
            setErrors(prev => ({
                ...prev,
                confirmPassword: 'Passwords do not match'
            }));
        }

        if (name === 'phone' && value && !validatePhone(value)) {
            setErrors(prev => ({
                ...prev,
                phone: 'Please enter a valid phone number'
            }));
        }

        if (name === 'name' && value && !validateName(value)) {
            setErrors(prev => ({
                ...prev,
                name: 'Name must be 2-50 characters and contain only letters'
            }));
        }

        if (name === 'address' && value && !validateAddress(value)) {
            setErrors(prev => ({
                ...prev,
                address: 'Address must be between 5 and 200 characters'
            }));
        }

        if (name === 'shopName' && value && !validateShopName(value)) {
            setErrors(prev => ({
                ...prev,
                shopName: 'Shop name must be between 3 and 50 characters'
            }));
        }

        if (name === 'shopDescription' && value && !validateShopDescription(value)) {
            setErrors(prev => ({
                ...prev,
                shopDescription: 'Shop description cannot exceed 500 characters'
            }));
        }
    };

    const checkPasswordStrength = (password) => {
        const minLength = 8;
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

        if (password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar) {
            setPasswordStrength('strong');
        } else if (password.length >= minLength && ((hasUpperCase && hasLowerCase) || (hasNumbers && hasSpecialChar))) {
            setPasswordStrength('medium');
        } else {
            setPasswordStrength('weak');
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!isLogin) {
            if (!formData.name) {
                newErrors.name = 'Name is required';
            } else if (!validateName(formData.name)) {
                newErrors.name = 'Please enter a valid name';
            }

            if (!formData.email) {
                newErrors.email = 'Email is required';
            } else if (!validateEmail(formData.email)) {
                newErrors.email = 'Please enter a valid email';
            }

            if (!formData.password) {
                newErrors.password = 'Password is required';
            } else if (!validatePassword(formData.password)) {
                newErrors.password = 'Password must be at least 8 characters long and contain uppercase, lowercase, number and special character';
            }

            if (!formData.confirmPassword) {
                newErrors.confirmPassword = 'Please confirm your password';
            } else if (formData.password !== formData.confirmPassword) {
                newErrors.confirmPassword = 'Passwords do not match';
            }

            if (formData.phone && !validatePhone(formData.phone)) {
                newErrors.phone = 'Please enter a valid phone number';
            }

            if (formData.address && !validateAddress(formData.address)) {
                newErrors.address = 'Please enter a valid address';
            }

            if (isSeller) {
                if (!formData.shopName) {
                    newErrors.shopName = 'Shop name is required';
                } else if (!validateShopName(formData.shopName)) {
                    newErrors.shopName = 'Shop name must be between 3 and 50 characters';
                }

                if (formData.shopDescription && !validateShopDescription(formData.shopDescription)) {
                    newErrors.shopDescription = 'Shop description cannot exceed 500 characters';
                }
            }
        } else {
            if (!formData.email) {
                newErrors.email = 'Email is required';
            } else if (!validateEmail(formData.email)) {
                newErrors.email = 'Please enter a valid email';
            }

            if (!formData.password) {
                newErrors.password = 'Password is required';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        try {
            if (isLogin) {
                await dispatch(login({
                    email: formData.email,
                    password: formData.password
                })).unwrap();
            } else {
                await dispatch(register({
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    phone: formData.phone,
                    address: formData.address,
                    shopName: isSeller ? formData.shopName : undefined,
                    shopDescription: isSeller ? formData.shopDescription : undefined,
                    role: isSeller ? 'seller' : 'buyer'
                })).unwrap();
            }
        } catch (error) {
            setErrors(prev => ({
                ...prev,
                submit: error.message || 'An error occurred'
            }));
        }
    };

    const getPasswordStrengthColor = () => {
        switch (passwordStrength) {
            case 'strong':
                return '#4CAF50';
            case 'medium':
                return '#FFC107';
            case 'weak':
                return '#F44336';
            default:
                return '#ccc';
        }
    };

    return (
        <div className="login-signup-container">
            <div className="form-container">
                <h1>{isLogin ? 'Login' : 'Sign Up'}</h1>
                
                {!isLogin && (
                    <div className="role-toggle">
                        <button
                            className={!isSeller ? 'active' : ''}
                            onClick={() => setIsSeller(false)}
                            type="button"
                        >
                            Buyer Account
                        </button>
                        <button
                            className={isSeller ? 'active' : ''}
                            onClick={() => setIsSeller(true)}
                            type="button"
                        >
                            Seller Account
                        </button>
                    </div>
                )}

                {isSeller && !isLogin && (
                    <div className="role-info">
                        <p>Seller accounts allow you to list and manage your products, track orders, and manage your shop.</p>
                    </div>
                )}

                {errors.submit && <div className="error-message">{errors.submit}</div>}
                
                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <div className="form-group">
                            <label htmlFor="name">Name</label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className={errors.name ? 'error' : ''}
                                required
                            />
                            {errors.name && <span className="error-message">{errors.name}</span>}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className={errors.email ? 'error' : ''}
                            required
                        />
                        {errors.email && <span className="error-message">{errors.email}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <div className="password-input">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className={errors.password ? 'error' : ''}
                                required
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                        {errors.password && <span className="error-message">{errors.password}</span>}
                        {!isLogin && (
                            <div className="password-strength">
                                <span>Password Strength: </span>
                                <span className={`strength-${passwordStrength}`}>
                                    {passwordStrength.charAt(0).toUpperCase() + passwordStrength.slice(1)}
                                </span>
                            </div>
                        )}
                    </div>

                    {!isLogin && (
                        <div className="form-group">
                            <label htmlFor="confirmPassword">Confirm Password</label>
                            <input
                                type="password"
                                id="confirmPassword"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                className={errors.confirmPassword ? 'error' : ''}
                                required
                            />
                            {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
                        </div>
                    )}

                    {!isLogin && (
                        <>
                            <div className="form-group">
                                <label htmlFor="phone">Phone Number</label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className={errors.phone ? 'error' : ''}
                                    placeholder="+233XXXXXXXXX"
                                />
                                {errors.phone && <span className="error-message">{errors.phone}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="address">Address</label>
                                <textarea
                                    id="address"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    className={errors.address ? 'error' : ''}
                                    rows="3"
                                />
                                {errors.address && <span className="error-message">{errors.address}</span>}
                            </div>

                            <div className="form-group">
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={isSeller}
                                        onChange={(e) => setIsSeller(e.target.checked)}
                                    />
                                    Register as a Seller
                                </label>
                            </div>

                            {isSeller && (
                                <>
                                    <div className="form-group">
                                        <label htmlFor="shopName">Shop Name</label>
                                        <input
                                            type="text"
                                            id="shopName"
                                            name="shopName"
                                            value={formData.shopName}
                                            onChange={handleChange}
                                            className={errors.shopName ? 'error' : ''}
                                            required
                                        />
                                        {errors.shopName && <span className="error-message">{errors.shopName}</span>}
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="shopDescription">Shop Description</label>
                                        <textarea
                                            id="shopDescription"
                                            name="shopDescription"
                                            value={formData.shopDescription}
                                            onChange={handleChange}
                                            className={errors.shopDescription ? 'error' : ''}
                                            rows="4"
                                            placeholder="Tell customers about your shop..."
                                        />
                                        {errors.shopDescription && <span className="error-message">{errors.shopDescription}</span>}
                                    </div>
                                </>
                            )}
                        </>
                    )}

                    <button type="submit" className="submit-button">
                        {isLogin ? 'Login' : 'Sign Up'}
                    </button>
                </form>

                <div className="form-footer">
                    <p>
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <button
                            type="button"
                            className="toggle-form"
                            onClick={() => {
                                setIsLogin(!isLogin);
                                setErrors({});
                                setFormData({
                                    name: '',
                                    email: '',
                                    password: '',
                                    confirmPassword: '',
                                    phone: '',
                                    address: '',
                                    shopName: '',
                                    shopDescription: '',
                                });
                            }}
                        >
                            {isLogin ? 'Sign Up' : 'Login'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginSignup;
