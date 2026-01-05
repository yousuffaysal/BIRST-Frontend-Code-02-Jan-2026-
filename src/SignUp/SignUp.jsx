import React, { useContext, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { motion } from 'framer-motion';

import SocialLogin from "../components/SocialLogin";
import { loadCaptchaEnginge, LoadCanvasTemplate, validateCaptcha } from 'react-simple-captcha';
import { getAuth, signOut } from 'firebase/auth';
import { AuthContext } from "../Providers/AuthProvider";
import useAxiosPublic from "../hooks/useAxiosPublic";

const SignUp = () => {
    const [disabled, setDisabled] = useState(true);
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const axiosPublic = useAxiosPublic();
    const { register, handleSubmit, reset, formState: { errors } } = useForm();
    const { createUser, updateUserProfile } = useContext(AuthContext);
    const navigate = useNavigate();
    const auth = getAuth();

    const image_hosting_key = import.meta.env.VITE_IMAGE_HOSTING_KEY;
    const image_hosting_api = `https://api.imgbb.com/1/upload?key=${image_hosting_key}`;

    useEffect(() => {
        loadCaptchaEnginge(6);
    }, []);

    const handleValidateCaptcha = (element) => {
        const captchaValue = element?.value;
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

    const handleImageUpload = async (photo) => {
        const formData = new FormData();
        formData.append('image', photo);

        try {
            const response = await fetch(image_hosting_api, {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            return data.data.url;
        } catch (error) {
            console.error('Image upload failed:', error);
            return null;
        }
    };

    const onSubmit = async (data) => {
        if (!termsAccepted) {
            Swal.fire({
                title: 'Terms & Conditions Required',
                text: 'Please accept the terms and conditions to continue',
                icon: 'warning',
                confirmButtonText: 'Ok'
            });
            return;
        }

        let photoURL = data.photoURL;
        if (data.photo && data.photo[0]) {
            photoURL = await handleImageUpload(data.photo[0]);
            if (!photoURL) {
                Swal.fire({
                    icon: 'error',
                    title: 'Image Upload Failed',
                    text: 'Please try again or use a photo URL instead.'
                });
                return;
            }
        }

        try {
            const result = await createUser(data.email, data.password);
            console.log("User Created:", result.user);

            await updateUserProfile(data.name, photoURL);
            console.log("User profile info updated");

            const userInfo = {
                uid: result.user.uid,
                name: data.name,
                email: data.email,
                photoURL: photoURL,
                emailVerified: false
            };

            const res = await axiosPublic.post("/users", userInfo);

            if (res.data.insertedId) {
                reset();
                await signOut(auth);

                await Swal.fire({
                    title: 'Account Created Successfully!',
                    html: `
                        <div class="space-y-4">
                            <div class="text-[#2E7D32]">
                                <svg class="mx-auto h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                            </div>
                            <p class="text-[#6B7280]">Please verify your email address:</p>
                            <p class="font-semibold text-[#0B2340]">${data.email}</p>
                            <p class="text-sm text-[#6B7280] mt-2">A verification link has been sent to your email. Please verify your email to activate your account.</p>
                            <p class="text-sm text-[#6B7280]">You cannot log in until your email is verified.</p>
                        </div>
                    `,
                    icon: 'success',
                    confirmButtonColor: '#1FB6FF',
                    confirmButtonText: 'Go to Login',
                    allowOutsideClick: false
                });

                navigate("/login");
            }
        } catch (error) {
            console.error("Signup Error:", error);
            Swal.fire({
                icon: 'error',
                title: 'Signup Failed',
                text: error.message,
                confirmButtonColor: '#005482'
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
                    {/* Logo and Header */}
                    <div className="text-center space-y-2">
                        <img
                            src="https://res.cloudinary.com/duh7c5x99/image/upload/v1766853461/BIRST_LOGO_rkjxm3.svg"
                            alt="BIRST Logo"
                            className="h-14 w-auto mx-auto mb-2"
                        />
                        <h1 className="text-2xl font-bold text-[#0B2340] font-Helvetica">Create Account</h1>
                        <p className="text-gray-500 text-sm">Join the BIRST community today</p>
                    </div>

                    {/* Sign Up Form */}
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div className="space-y-3">
                            {/* Name Input */}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">Full Name</label>
                                <input
                                    type="text"
                                    placeholder="Your name *"
                                    {...register("name", { required: "Name is required" })}
                                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#1FB6FF] focus:ring-1 focus:ring-[#1FB6FF] text-[#0B2340] placeholder-gray-400 text-sm transition-all"
                                />
                                {errors.name && (
                                    <span className="text-red-500 text-xs mt-1">{errors.name.message}</span>
                                )}
                            </div>

                            {/* Photo Upload */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">Photo Upload</label>
                                    <label className="flex items-center justify-center w-full px-4 py-2 bg-white border border-gray-300 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 hover:border-[#1FB6FF] transition-all">
                                        <span className="text-xs text-gray-500">Choose File</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            {...register("photo")}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">Or Photo URL</label>
                                    <input
                                        type="text"
                                        placeholder="https://..."
                                        {...register("photoURL")}
                                        className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#1FB6FF] text-[#0B2340] placeholder-gray-400 text-sm"
                                    />
                                </div>
                            </div>

                            {/* Email Input */}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">Email Address</label>
                                <input
                                    type="email"
                                    placeholder="Your email address *"
                                    {...register("email", { required: "Email is required" })}
                                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#1FB6FF] focus:ring-1 focus:ring-[#1FB6FF] text-[#0B2340] placeholder-gray-400 text-sm transition-all"
                                />
                                {errors.email && (
                                    <span className="text-red-500 text-xs mt-1">{errors.email.message}</span>
                                )}
                            </div>

                            {/* Password Input */}
                            <div>
                                <div className="relative">
                                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">Password</label>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Create password *"
                                        {...register("password", {
                                            required: "Password is required",
                                            minLength: {
                                                value: 6,
                                                message: "Min 6 characters"
                                            },
                                            pattern: {
                                                value: /(?=.*[A-Z])(?=.*[!@#$&*])(?=.*[0-9])(?=.*[a-z])/,
                                                message: "Use Aa1!"
                                            }
                                        })}
                                        className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#1FB6FF] focus:ring-1 focus:ring-[#1FB6FF] text-[#0B2340] placeholder-gray-400 text-sm transition-all"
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
                                {errors.password && (
                                    <span className="text-red-500 text-xs mt-1">{errors.password.message}</span>
                                )}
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
                                        id="signupCaptcha"
                                        placeholder="Enter captcha"
                                        className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#1FB6FF] text-[#0B2340] placeholder-gray-400 text-sm"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleValidateCaptcha(document.getElementById('signupCaptcha'))}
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

                        {/* Sign Up Button */}
                        <button
                            type="submit"
                            disabled={disabled || !termsAccepted}
                            className="w-full py-3 px-6 bg-[#1FB6FF] hover:bg-[#0099e6] text-white font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transform active:scale-95"
                        >
                            <span>Create Account</span>
                        </button>

                        {/* Google Sign In */}
                        <div className="pt-2">
                            <SocialLogin key="social-login" />
                        </div>

                        {/* Sign In Link */}
                        <div className="flex items-center justify-between text-sm pt-2">
                            <Link to="/login" className="text-[#1FB6FF] hover:text-[#0B2340] font-medium transition-colors">
                                Already have an account? Sign In
                            </Link>
                            <Link to="/forgot-password" className="text-gray-500 hover:text-[#0B2340] transition-colors">
                                Lost password?
                            </Link>
                        </div>
                    </form>
                </motion.div>
            </div>
        </div>
    );
};

export default SignUp;