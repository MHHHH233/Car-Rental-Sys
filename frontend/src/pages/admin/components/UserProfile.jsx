import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { useDispatch, useSelector } from "react-redux";
import { toggleNavbarPage } from "../../../redux/adminSlices/adminDashboardSlice/DashboardSlice";
import {
  editUserProfile,
  setUpdated,
  setProfilePicture,
  signOut,
} from "../../../redux/user/userSlice";
import { useNavigate } from "react-router-dom";
import {
  FiCamera, FiLogOut, FiSave, FiX,
  FiUser, FiPhone, FiMail, FiEdit2,
  FiShield,
} from "react-icons/fi";
import toast, { Toaster } from "react-hot-toast";

const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || "";
const DEFAULT_AVATAR =
  "https://ui-avatars.com/api/?background=4f46e5&color=fff&size=256&bold=true";

/* ─────────── styles ─────────── */
const overlay = {
  position: "fixed", inset: 0,
  background: "rgba(15,23,42,0.45)",
  backdropFilter: "blur(4px)",
  zIndex: 9998,
  display: "flex", alignItems: "center", justifyContent: "center",
  padding: "1rem",
  animation: "ap_fadeIn .2s ease",
};

const card = {
  background: "#fff",
  borderRadius: "20px",
  width: "100%",
  maxWidth: "500px",
  boxShadow: "0 25px 60px rgba(0,0,0,.2)",
  overflow: "hidden",
  animation: "ap_slideUp .25s ease",
  position: "relative",
};

const labelStyle = {
  display: "flex", alignItems: "center", gap: 5,
  fontSize: 11, fontWeight: 700, color: "#475569",
  marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.7,
};

const inputStyle = {
  width: "100%", padding: "9px 13px",
  border: "1.5px solid #e2e8f0", borderRadius: 10,
  fontSize: 14, color: "#1e293b",
  outline: "none", background: "#fff",
  transition: "border-color .2s, box-shadow .2s",
  boxSizing: "border-box",
  fontFamily: "inherit",
};

const btnBase = {
  padding: "9px 22px", borderRadius: 10,
  fontSize: 13, fontWeight: 600,
  cursor: "pointer", border: "none",
  transition: "background .2s, opacity .2s",
  display: "flex", alignItems: "center", gap: 6,
};

const UserProfile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const currentUser = useSelector((state) => state.user.currentUser);
  const { username, email, phoneNumber, profilePicture } = currentUser || {};

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState(username || "");
  const [phone, setPhone] = useState(phoneNumber || "");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const fileInputRef = useRef(null);

  const currentAvatar =
    avatarPreview ||
    profilePicture ||
    `${DEFAULT_AVATAR}&name=${encodeURIComponent(username || "Admin")}`;

  /* ── Avatar pick ── */
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Max 5 MB"); return; }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  /* ── Save ── */
  const handleSave = async () => {
    if (!name.trim()) { toast.error("Name is required"); return; }
    try {
      setIsSaving(true);
      const token =
        localStorage.getItem("accessToken") || localStorage.getItem("token");

      // 1. Avatar upload
      if (avatarFile) {
        const fd = new FormData();
        fd.append("avatar", avatarFile);
        const res = await fetch(`${BASE_URL}/api/profile/avatar`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        });
        if (res.ok) {
          const data = await res.json();
          const path = data.data?.avatarPath;
          if (path) dispatch(setProfilePicture(`${BASE_URL}/api/uploads/${path}`));
        }
      }

      // 2. Profile text
      const res = await fetch(`${BASE_URL}/api/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ fullname: name.trim(), phone: phone.trim() }),
      });

      if (res.ok) {
        const data = await res.json();
        const u = data.data || {};
        dispatch(editUserProfile({
          username: u.fullname ?? name,
          email: u.email ?? email,
          phoneNumber: u.phone ?? phone,
          adress: currentUser?.adress,
        }));
        dispatch(setUpdated(true));
        toast.success("Profile updated!");
        setIsEditing(false);
        setAvatarFile(null);
        setAvatarPreview(null);
      } else {
        toast.error("Update failed. Try again.");
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred.");
    } finally {
      setIsSaving(false);
    }
  };

  /* ── Sign out ── */
  const handleSignOut = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    dispatch(signOut());
    dispatch(toggleNavbarPage("userProfile"));
    navigate("/signin");
  };

  const closePopup = () => {
    dispatch(toggleNavbarPage("userProfile"));
    setIsEditing(false);
    setAvatarFile(null);
    setAvatarPreview(null);
  };

  /* ─────────── Portal modal ─────────── */
  return createPortal(
    <>
      <Toaster position="top-right" />
      <style>{`
        @keyframes ap_fadeIn  { from { opacity:0 } to { opacity:1 } }
        @keyframes ap_slideUp { from { transform:translateY(24px);opacity:0 } to { transform:translateY(0);opacity:1 } }
        @keyframes ap_spin    { to { transform:rotate(360deg) } }
        .ap-inp:focus { border-color:#4f46e5 !important; box-shadow:0 0 0 3px rgba(79,70,229,.12) !important; }
      `}</style>

      <div style={overlay} onClick={(e) => { if (e.target === e.currentTarget) closePopup(); }}>
        <div style={card}>

          {/* ── Gradient Hero ── */}
          <div style={{
            background: "linear-gradient(135deg,#4f46e5 0%,#7c3aed 55%,#a855f7 100%)",
            padding: "28px 28px 72px",
            position: "relative",
          }}>
            {/* Header row */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                  <FiShield size={15} color="rgba(255,255,255,.8)" />
                  <span style={{
                    fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,.7)",
                    textTransform: "uppercase", letterSpacing: 1.2,
                  }}>Administrator</span>
                </div>
                <h2 style={{ color: "#fff", fontSize: 20, fontWeight: 700, margin: 0, letterSpacing: "-0.3px" }}>
                  {isEditing ? "Edit Profile" : username || "Admin"}
                </h2>
                {!isEditing && (
                  <p style={{ color: "rgba(255,255,255,.65)", fontSize: 13, marginTop: 2 }}>{email}</p>
                )}
              </div>
              <button
                onClick={closePopup}
                style={{
                  background: "rgba(255,255,255,.15)", border: "none",
                  borderRadius: "50%", width: 34, height: 34,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer", color: "#fff", transition: "background .2s",
                }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,.28)"}
                onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,.15)"}
              >
                <FiX size={16} />
              </button>
            </div>

            {/* Overlapping avatar */}
            <div style={{ position: "absolute", bottom: -52, left: 28 }}>
              <div style={{ position: "relative", width: 100, height: 100 }}>
                <img
                  src={currentAvatar}
                  alt="admin avatar"
                  style={{
                    width: 100, height: 100, borderRadius: "50%",
                    objectFit: "cover",
                    border: "4px solid #fff",
                    boxShadow: "0 6px 24px rgba(0,0,0,.18)",
                  }}
                  onError={(e) => { e.currentTarget.src = DEFAULT_AVATAR; }}
                />
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      position: "absolute", bottom: 2, right: 2,
                      background: "#4f46e5", border: "2px solid #fff",
                      borderRadius: "50%", width: 28, height: 28,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      cursor: "pointer", color: "#fff", transition: "background .2s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "#4338ca"}
                    onMouseLeave={e => e.currentTarget.style.background = "#4f46e5"}
                  >
                    <FiCamera size={13} />
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                style={{ display: "none" }}
                onChange={handleAvatarChange}
              />
            </div>
          </div>

          {/* ── Body ── */}
          <div style={{ padding: "66px 28px 28px" }}>

            {avatarFile && (
              <div style={{
                background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8,
                padding: "7px 12px", marginBottom: 16, fontSize: 12, color: "#16a34a",
                display: "flex", alignItems: "center", gap: 6,
              }}>
                📎 <strong>{avatarFile.name}</strong> — will upload on save
              </div>
            )}

            {/* ── View mode ── */}
            {!isEditing && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div style={{ background: "#f8fafc", borderRadius: 10, padding: "10px 14px" }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: .7, marginBottom: 3 }}>Full Name</p>
                    <p style={{ fontSize: 14, fontWeight: 600, color: "#1e293b" }}>{username || "—"}</p>
                  </div>
                  <div style={{ background: "#f8fafc", borderRadius: 10, padding: "10px 14px" }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: .7, marginBottom: 3 }}>Phone</p>
                    <p style={{ fontSize: 14, fontWeight: 600, color: "#1e293b" }}>{phoneNumber || "—"}</p>
                  </div>
                  <div style={{ background: "#f8fafc", borderRadius: 10, padding: "10px 14px", gridColumn: "1 / -1" }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: .7, marginBottom: 3 }}>Email</p>
                    <p style={{ fontSize: 14, fontWeight: 600, color: "#1e293b" }}>{email || "—"}</p>
                  </div>
                </div>
              </div>
            )}

            {/* ── Edit mode ── */}
            {isEditing && (
              <div style={{ display: "grid", gap: 14, marginBottom: 20 }}>
                {/* Name */}
                <div>
                  <label style={labelStyle}><FiUser size={11} /> Full Name</label>
                  <input
                    className="ap-inp"
                    style={inputStyle}
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Enter full name"
                  />
                </div>
                {/* Email read-only */}
                <div>
                  <label style={labelStyle}><FiMail size={11} /> Email Address</label>
                  <div style={{ position: "relative" }}>
                    <input
                      style={{ ...inputStyle, background: "#f8fafc", color: "#94a3b8", cursor: "not-allowed", paddingRight: 85 }}
                      value={email || ""}
                      readOnly
                    />
                    <span style={{
                      position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
                      fontSize: 9, fontWeight: 700, color: "#94a3b8",
                      background: "#e2e8f0", borderRadius: 4, padding: "2px 6px",
                      letterSpacing: .5, textTransform: "uppercase",
                    }}>Read-only</span>
                  </div>
                </div>
                {/* Phone */}
                <div>
                  <label style={labelStyle}><FiPhone size={11} /> Phone Number</label>
                  <input
                    className="ap-inp"
                    style={inputStyle}
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+212 6XX XXX XXX"
                  />
                </div>
              </div>
            )}

            {/* ── Action buttons ── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {!isEditing ? (
                <>
                  <button
                    onClick={() => { setName(username || ""); setPhone(phoneNumber || ""); setIsEditing(true); }}
                    style={{ ...btnBase, background: "#4f46e5", color: "#fff", justifyContent: "center" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#4338ca"}
                    onMouseLeave={e => e.currentTarget.style.background = "#4f46e5"}
                  >
                    <FiEdit2 size={13} /> Edit Profile
                  </button>
                  <button
                    onClick={handleSignOut}
                    style={{
                      ...btnBase,
                      background: "#fff", color: "#ef4444",
                      border: "1.5px solid #fee2e2", justifyContent: "center",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "#fef2f2"}
                    onMouseLeave={e => e.currentTarget.style.background = "#fff"}
                  >
                    <FiLogOut size={13} /> Sign Out
                  </button>
                </>
              ) : (
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    onClick={() => { setIsEditing(false); setAvatarFile(null); setAvatarPreview(null); }}
                    disabled={isSaving}
                    style={{
                      ...btnBase, flex: 1, justifyContent: "center",
                      background: "#fff", color: "#64748b",
                      border: "1.5px solid #e2e8f0",
                      opacity: isSaving ? .6 : 1,
                    }}
                    onMouseEnter={e => { if (!isSaving) e.currentTarget.style.background = "#f1f5f9"; }}
                    onMouseLeave={e => e.currentTarget.style.background = "#fff"}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isSaving}
                    style={{
                      ...btnBase, flex: 1, justifyContent: "center",
                      background: isSaving ? "#818cf8" : "#4f46e5",
                      color: "#fff",
                      cursor: isSaving ? "not-allowed" : "pointer",
                    }}
                    onMouseEnter={e => { if (!isSaving) e.currentTarget.style.background = "#4338ca"; }}
                    onMouseLeave={e => { if (!isSaving) e.currentTarget.style.background = "#4f46e5"; }}
                  >
                    {isSaving ? (
                      <>
                        <span style={{
                          display: "inline-block", width: 13, height: 13,
                          border: "2px solid rgba(255,255,255,.35)",
                          borderTopColor: "#fff", borderRadius: "50%",
                          animation: "ap_spin .7s linear infinite",
                        }} />
                        Saving…
                      </>
                    ) : (
                      <><FiSave size={13} /> Save Changes</>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </>,
    document.body
  );
};

export default UserProfile;
