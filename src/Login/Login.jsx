import React, { useEffect, useState, useRef, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loadCaptchaEnginge, LoadCanvasTemplate, validateCaptcha } from 'react-simple-captcha';
import Swal from 'sweetalert2';
import { motion } from 'framer-motion';

import SocialLogin from '../components/SocialLogin';
import { AuthContext } from '../Providers/AuthProvider';

const Login = () => {
    const [disabled, setDisabled] = useState(true);
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const emailRef = useRef(null);
    const passwordRef = useRef(null);

    const { signIn } = useContext(AuthContext);

    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || "/";

    useEffect(() => {
        loadCaptchaEnginge(6);
    }, []);

    const handleLogin = (event) => {
        event.preventDefault();

        if (!termsAccepted) {
            Swal.fire({
                title: 'Terms & Conditions Required',
                text: 'Please accept the terms and conditions to continue',
                icon: 'warning',
                confirmButtonText: 'Ok'
            });
            return;
        }

        const form = event.target;
        const email = form.email.value;
        const password = form.password.value;

        signIn(email, password)
            .then((result) => {
                Swal.fire({
                    title: 'Login Successful!',
                    icon: 'success',
                    showClass: { popup: 'animate__animated animate__fadeInDown' },
                    hideClass: { popup: 'animate__animated animate__fadeOutUp' },
                });
                navigate(from, { replace: true });
            })
            .catch((error) => {
                let errorMessage = error.message;
                Swal.fire({
                    title: 'Login Failed',
                    text: errorMessage,
                    icon: 'error',
                    confirmButtonText: 'OK',
                    confirmButtonColor: '#005482'
                });
            });
    };

    const handleValidateCaptcha = (e) => {
        const captchaValue = e.target.value;
        if (validateCaptcha(captchaValue)) {
            setDisabled(false);
            Swal.fire({
                icon: 'success',
                title: 'Captcha Validated!',
                showConfirmButton: false,
                timer: 1500
            });
        } else {
            setDisabled(true);
            Swal.fire({
                icon: 'error',
                title: 'Invalid Captcha',
                text: 'Please try again',
                confirmButtonText: 'Ok'
            });
        }
    };

    return (
        <div className="min-h-screen w-full bg-[#fffff0] flex fixed inset-0 overflow-hidden font-sans">
            {/* Back to Home Button */}
            <Link
                to="/"
                className="absolute top-6 left-6 z-50 flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur rounded-full text-[#0B2340] hover:text-[#1FB6FF] hover:shadow-lg transition-all font-bold text-sm border border-gray-200"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m15 18-6-6 6-6" />
                </svg>
                Back to Home
            </Link>
            {/* Left Section with Image */}
            <div className="hidden lg:flex lg:w-1/2 bg-[#fffff0] items-center justify-center p-8 relative">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8 }}
                    className="w-full h-full relative flex items-center justify-center"
                >
                    {/* Added mix-blend-multiply to blend the image background with ivory if it's not perfectly transparent */}
                    <img
                        src="https://res.cloudinary.com/duh7c5x99/image/upload/v1767195146/Gemini_Generated_Image_479pjn479pjn479p_t1sato.png"
                        alt="Entering the Door"
                        className="max-w-md w-full max-h-[60vh] object-contain mix-blend-multiply"
                    />
                </motion.div>
            </div>

            {/* Right Section with Form */}
            <div className="w-full lg:w-1/2 bg-[#fffff0] flex items-center justify-center p-6 lg:p-12 overflow-y-auto">
                <motion.div
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="w-full max-w-sm space-y-6"
                >
                    {/* Logo and Welcome Text */}
                    <div className="text-center space-y-2">
                        <img
                            src="https://res.cloudinary.com/duh7c5x99/image/upload/v1766853461/BIRST_LOGO_rkjxm3.svg"
                            alt="BIRST Logo"
                            className="h-16 w-auto mx-auto mb-4"
                        />
                        <h1 className="text-2xl font-bold text-[#0B2340] font-Helvetica">Welcome Back!</h1>
                        <p className="text-gray-500 text-sm">Please login to your account</p>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-3">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">Email Address</label>
                                <input
                                    ref={emailRef}
                                    type="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#1FB6FF] focus:ring-1 focus:ring-[#1FB6FF] text-[#0B2340] placeholder-gray-400 text-sm transition-all"
                                    required
                                />
                            </div>
                            <div>
                                <div className="relative">
                                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">Password</label>
                                    <input
                                        ref={passwordRef}
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        placeholder="Enter password"
                                        className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#1FB6FF] focus:ring-1 focus:ring-[#1FB6FF] text-[#0B2340] placeholder-gray-400 text-sm transition-all"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-[28px] text-gray-400 hover:text-[#1FB6FF] transition-colors"
                                    >
                                        {showPassword ? (
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                                            </svg>
                                        ) : (
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
                                                <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Captcha Section */}
                            <div className="space-y-2 p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
                                <div className="captcha-wrapper bg-gray-50 rounded p-1 mb-1 border border-gray-100 scale-90 origin-left">
                                    <LoadCanvasTemplate />
                                </div>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        name="captcha"
                                        id="captcha"
                                        placeholder="Enter captcha"
                                        className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#1FB6FF] text-[#0B2340] placeholder-gray-400 text-sm"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleValidateCaptcha({ target: document.getElementById('captcha') })}
                                        className="px-4 py-2 bg-[#1FB6FF] hover:bg-[#0099e6] text-white text-sm font-bold rounded-lg transition-all"
                                    >
                                        Verify
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Terms and Conditions */}
                        <div className="flex items-center pt-2">
                            <input
                                type="checkbox"
                                id="terms"
                                checked={termsAccepted}
                                onChange={(e) => setTermsAccepted(e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 text-[#1FB6FF] focus:ring-[#1FB6FF]"
                            />
                            <label htmlFor="terms" className="ml-2 text-xs text-gray-600">
                                I have read and agree to all{' '}
                                <Link to="/terms" className="text-[#1FB6FF] hover:text-[#0B2340] transition-colors" target="_blank">
                                    Terms & conditions
                                </Link>
                            </label>
                        </div>

                        {/* Login Button */}
                        <button
                            type="submit"
                            disabled={disabled || !termsAccepted}
                            className="w-full py-3 px-6 bg-[#1FB6FF] hover:bg-[#0099e6] text-white font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transform active:scale-95"
                        >
                            <span>Sign In</span>
                        </button>

                        {/* Google Sign In */}
                        <div className="pt-2">
                            <SocialLogin key="social-login" />
                        </div>

                        {/* Sign Up Link */}
                        <div className="flex items-center justify-between text-sm pt-2">
                            <Link to="/signup" className="text-[#1FB6FF] hover:text-[#0B2340] font-medium transition-colors">
                                Create an account
                            </Link>
                            <Link to="/forgot-password" className="text-gray-500 hover:text-[#0B2340] transition-colors">
                                Forgot password?
                            </Link>
                        </div>
                    </form>
                </motion.div>
            </div>
        </div>
    );
};

export default Login;