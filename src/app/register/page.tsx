"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { MUSICAL_ROLES } from "@/lib/constants";
import { MusicalRole } from "@/types";
import LivingStoneLogo from "@/components/brand/LivingStoneLogo";
import {
  User,
  Mail,
  Lock,
  MessageCircle,
  Music,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  Camera,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    whatsAppNumber: "",
    password: "",
    confirmPassword: "",
  });

  const [selectedRoles, setSelectedRoles] = useState<MusicalRole[]>(["Singer"]);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file (JPEG, PNG, WebP, or GIF).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Profile photo must be smaller than 5 MB.");
      return;
    }

    setError(null);
    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const toggleRole = (role: MusicalRole) => {
    if (selectedRoles.includes(role)) {
      if (selectedRoles.length > 1) {
        setSelectedRoles(selectedRoles.filter((r) => r !== role));
      }
    } else {
      setSelectedRoles([...selectedRoles, role]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!formData.email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!formData.whatsAppNumber.trim()) {
      setError("WhatsApp number is required for Sunday coordination.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (selectedRoles.length === 0) {
      setError("Please select at least one musical role or instrument.");
      return;
    }

    const res = await register({
      fullName: formData.fullName,
      email: formData.email,
      password: formData.password,
      phoneNumber: formData.phoneNumber || formData.whatsAppNumber,
      whatsAppNumber: formData.whatsAppNumber,
      musicalRoles: selectedRoles,
      avatarFile,
    });

    if (res.success && res.activated) {
      router.replace("/");
    } else if (res.success) {
      router.replace("/pending-approval");
    } else {
      setError(res.error || "Failed to register account. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-[#060814] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-x-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-80 ls-gradient-glow pointer-events-none" />

      <div className="w-full max-w-lg mx-auto z-10 space-y-6 my-8">
        {/* Logo and Brand Header */}
        <div className="text-center space-y-3">
          <Link href="/" className="inline-block hover:scale-105 transition-transform">
            <div className="px-5 py-3 rounded-3xl bg-[#0D0E73] shadow-xl border border-white/20 inline-flex items-center justify-center">
              <LivingStoneLogo variant="full" size="sm" />
            </div>
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Join Living Stone Worship Team
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Register your profile to access Sunday service plans, rehearsal updates, and music resources
            </p>
          </div>
        </div>

        {/* Security / Admin Activation Callout Banner */}
        <div className="p-3.5 rounded-2xl bg-[#0E1442] border border-[#2D377D] text-xs text-slate-300 flex items-start gap-3 shadow-lg">
          <ShieldCheck className="w-5 h-5 text-[#5069F7] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-semibold text-white">Admin Activation Required</p>
            <p className="text-[11px] text-slate-400">
              To protect church band schedules, your account will be reviewed and activated by an official admin before you can access the app.
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5 animate-in shake">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Registration Form Card */}
        <form
          onSubmit={handleSubmit}
          className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl border border-[#1D2352]"
        >
          {/* Optional Profile Photo */}
          <div className="flex items-center gap-4 pb-2 border-b border-[#1D2352]">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="relative w-16 h-16 rounded-2xl bg-[#060814] border border-[#2D377D] hover:border-[#5069F7] flex items-center justify-center overflow-hidden shrink-0 transition-all group"
            >
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Avatar preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Camera className="w-6 h-6 text-slate-400 group-hover:text-white transition-colors" />
              )}
            </button>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-200">
                Profile Photo <span className="text-slate-500 font-normal">(Optional)</span>
              </p>
              <p className="text-[11px] text-slate-400">
                Upload a photo so your team recognizes you. Stored securely via Cloudinary.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-[11px] font-semibold text-[#5069F7] hover:underline"
              >
                {avatarFile ? "Change photo" : "Choose image"}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Section 1: Personal Details */}
          <div className="space-y-3">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              1. Personal Information
            </span>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Full Name <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Daniel Adeleke"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] focus:ring-2 focus:ring-[#0C1075]/50 text-white text-xs placeholder:text-slate-600 transition-all outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Email Address <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="name@livingstone.church"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] focus:ring-2 focus:ring-[#0C1075]/50 text-white text-xs placeholder:text-slate-600 transition-all outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>
                    Phone / WhatsApp Number <span className="text-rose-400">*</span>
                  </span>
                  <span className="text-[10px] text-emerald-400 font-normal">
                    WhatsApp recommended
                  </span>
                </label>
                <div className="relative">
                  <MessageCircle className="w-4 h-4 text-emerald-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    placeholder="+234 800 000 0000"
                    value={formData.whatsAppNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, whatsAppNumber: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-white text-xs placeholder:text-slate-600 transition-all outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Musical Roles & Instruments */}
          <div className="space-y-2 pt-2 border-t border-[#1D2352]">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5 text-purple-400" />
                2. Musical Roles & Instruments <span className="text-rose-400">*</span>
              </label>
              <span className="text-[10px] text-slate-500">Select all that apply</span>
            </div>

            <div className="flex flex-wrap gap-2 max-h-44 overflow-y-auto p-2 bg-[#060814] rounded-2xl border border-[#1D2352]">
              {MUSICAL_ROLES.map((role) => {
                const isSelected = selectedRoles.includes(role);
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => toggleRole(role)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 border active:scale-95 ${
                      isSelected
                        ? "bg-gradient-to-r from-[#0C1075] to-[#780B2B] text-white border-white/30 shadow-md shadow-[#0C1075]/40"
                        : "bg-[#0E1338] text-slate-400 border-[#1D2352] hover:text-slate-200 hover:border-[#2D377D]"
                    }`}
                  >
                    {isSelected ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <span className="text-slate-500">+</span>
                    )}
                    <span>{role}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: Password */}
          <div className="space-y-3 pt-2 border-t border-[#1D2352]">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              3. Security
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Password <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    placeholder="Min 6 characters"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] focus:ring-2 focus:ring-[#0C1075]/50 text-white text-xs placeholder:text-slate-600 transition-all outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Confirm Password <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      setFormData({ ...formData, confirmPassword: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#060814] border border-[#1D2352] focus:border-[#5069F7] focus:ring-2 focus:ring-[#0C1075]/50 text-white text-xs placeholder:text-slate-600 transition-all outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#0C1075] to-[#780B2B] hover:brightness-110 active:scale-98 text-white text-sm font-bold shadow-xl shadow-[#0C1075]/40 border border-white/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Submit Registration</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Already have account */}
          <div className="text-center pt-2">
            <p className="text-xs text-slate-400">
              Already registered?{" "}
              <Link href="/login" className="text-white font-bold hover:underline">
                Log In here
              </Link>
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}
