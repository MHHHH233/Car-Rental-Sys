import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { TbEditCircle } from "react-icons/tb";
import { FiCamera, FiX, FiUser, FiPhone, FiMapPin, FiMail } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { editUserProfile, setUpdated, setProfilePicture } from "../../redux/user/userSlice";
import { useForm } from "react-hook-form";

const BASE_URL = import.meta.env.VITE_PRODUCTION_BACKEND_URL || "";
const DEFAULT_AVATAR = "https://ui-avatars.com/api/?background=4f46e5&color=fff&size=256&bold=true";

/* ─── Inline style objects so we don't depend on extra Tailwind classes ─── */
const overlay = {
  position: "fixed", inset: 0,
  background: "rgba(15,23,42,0.55)",
  backdropFilter: "blur(4px)",
  zIndex: 9999,
  display: "flex", alignItems: "center", justifyContent: "center",
  padding: "1rem",
  animation: "fadeIn .2s ease",
};

const card = {
  background: "#fff",
  borderRadius: "20px",
  width: "100%",
  maxWidth: "660px",
  boxShadow: "0 25px 60px rgba(0,0,0,.18)",
  overflow: "hidden",
  animation: "slideUp .25s ease",
  position: "relative",
};

const ProfileEdit = () => {
  const [open, setOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const fileInputRef = useRef(null);

  const { username, email, phoneNumber, adress, profilePicture } = useSelector(
    (state) => state.user.currentUser
  );
  const dispatch = useDispatch();
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { username, phoneNumber, adress },
  });

  const currentAvatar =
    avatarPreview ||
    profilePicture ||
    `${DEFAULT_AVATAR}&name=${encodeURIComponent(username || "User")}`;

  /* ── Avatar pick ── */
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { alert("Max 5 MB"); return; }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  /* ── Upload avatar to backend ── */
  const uploadAvatar = async () => {
    const token = localStorage.getItem("accessToken") || localStorage.getItem("token");
    const fd = new FormData();
    fd.append("avatar", avatarFile);
    const res = await fetch(`${BASE_URL}/api/profile/avatar`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    });
    if (res.ok) {
      const data = await res.json();
      return data.data?.avatarPath || null;
    }
    return null;
  };

  /* ── Submit ── */
  const onSubmit = async (formData) => {
    try {
      setIsSaving(true);
      const token = localStorage.getItem("accessToken") || localStorage.getItem("token");

      // 1. Avatar upload
      if (avatarFile) {
        const path = await uploadAvatar();
        if (path) dispatch(setProfilePicture(`${BASE_URL}/api/uploads/${path}`));
      }

      // 2. Profile fields
      const res = await fetch(`${BASE_URL}/api/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ fullname: formData.username, phone: formData.phoneNumber }),
      });

      if (res.ok) {
        const resData = await res.json();
        const updated = resData.data || {};
        dispatch(editUserProfile({
          username: updated.fullname ?? formData.username,
          email: updated.email ?? email,
          phoneNumber: updated.phone ?? formData.phoneNumber,
          adress: formData.adress ?? adress,
        }));
        dispatch(setUpdated(true));
        closeModal();
      } else {
        console.error("Update failed", await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const closeModal = () => {
    setOpen(false);
    setAvatarFile(null);
    setAvatarPreview(null);
  };

  /* ── Modal rendered via portal ── */
  const modal = open
    ? createPortal(
        <>
          {/* Global keyframe animations */}
          <style>{`
            @keyframes fadeIn  { from { opacity:0 } to { opacity:1 } }
            @keyframes slideUp { from { transform:translateY(30px);opacity:0 } to { transform:translateY(0);opacity:1 } }
            @keyframes spin    { to { transform:rotate(360deg) } }
            .pf-input:focus { border-color:#4f46e5 !important; box-shadow:0 0 0 3px rgba(79,70,229,.12) !important; }
          `}</style>

          <div style={overlay} onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
            <div style={card}>

              {/* ── Hero Header ── */}
              <div style={{
                background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #a855f7 100%)",
                padding: "32px 36px 80px",
                position: "relative",
              }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                  <div>
                    <h2 style={{ color:"#fff", fontSize:"22px", fontWeight:700, margin:0, letterSpacing:"-0.3px" }}>
                      Edit Profile
                    </h2>
                    <p style={{ color:"rgba(255,255,255,.7)", fontSize:"13px", marginTop:"4px" }}>
                      Update your personal information
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeModal}
                    style={{
                      background:"rgba(255,255,255,.15)", border:"none", borderRadius:"50%",
                      width:36, height:36, cursor:"pointer", display:"flex",
                      alignItems:"center", justifyContent:"center", color:"#fff",
                      transition:"background .2s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background="rgba(255,255,255,.25)"}
                    onMouseLeave={e => e.currentTarget.style.background="rgba(255,255,255,.15)"}
                  >
                    <FiX size={18} />
                  </button>
                </div>

                {/* ── Avatar (overlaps the hero) ── */}
                <div style={{
                  position:"absolute", bottom:"-52px", left:"36px",
                }}>
                  <div style={{ position:"relative", width:104, height:104 }}>
                    <img
                      src={currentAvatar}
                      alt="avatar"
                      style={{
                        width:104, height:104, borderRadius:"50%",
                        objectFit:"cover", border:"4px solid #fff",
                        boxShadow:"0 4px 20px rgba(0,0,0,.18)",
                      }}
                      onError={(e) => { e.currentTarget.src = DEFAULT_AVATAR; }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        position:"absolute", bottom:2, right:2,
                        background:"#4f46e5", border:"2px solid #fff",
                        borderRadius:"50%", width:30, height:30,
                        display:"flex", alignItems:"center", justifyContent:"center",
                        cursor:"pointer", color:"#fff", transition:"background .2s",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background="#4338ca"}
                      onMouseLeave={e => e.currentTarget.style.background="#4f46e5"}
                    >
                      <FiCamera size={14} />
                    </button>
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/jpeg,image/png" style={{ display:"none" }} onChange={handleAvatarChange} />
                </div>
              </div>

              {/* ── Form Body ── */}
              <div style={{ padding:"72px 36px 32px" }}>

                {avatarFile && (
                  <div style={{
                    background:"#f0fdf4", border:"1px solid #bbf7d0", borderRadius:8,
                    padding:"8px 12px", marginBottom:20, fontSize:12, color:"#16a34a",
                    display:"flex", alignItems:"center", gap:6,
                  }}>
                    📎 <strong>{avatarFile.name}</strong> selected — will upload on save
                  </div>
                )}

                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"20px" }}>

                  {/* Full Name */}
                  <div style={{ gridColumn:"1 / -1" }}>
                    <label style={labelStyle}><FiUser size={12} /> Full Name</label>
                    <input
                      className="pf-input"
                      style={inputStyle}
                      placeholder="Enter your full name"
                      {...register("username", { required: "Name is required" })}
                    />
                    {errors.username && <p style={errStyle}>{errors.username.message}</p>}
                  </div>

                  {/* Email — read-only */}
                  <div style={{ gridColumn:"1 / -1" }}>
                    <label style={labelStyle}><FiMail size={12} /> Email Address</label>
                    <div style={{ position:"relative" }}>
                      <input
                        style={{ ...inputStyle, background:"#f8fafc", color:"#94a3b8", cursor:"not-allowed", paddingRight:90 }}
                        value={email || ""}
                        readOnly
                      />
                      <span style={{
                        position:"absolute", right:12, top:"50%", transform:"translateY(-50%)",
                        fontSize:10, fontWeight:600, color:"#94a3b8",
                        background:"#e2e8f0", borderRadius:4, padding:"2px 6px",
                        letterSpacing:.5, textTransform:"uppercase",
                      }}>Read-only</span>
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label style={labelStyle}><FiPhone size={12} /> Phone Number</label>
                    <input
                      style={inputStyle}
                      placeholder="+212 6XX XXX XXX"
                      {...register("phoneNumber")}
                    />
                  </div>

                  {/* Address */}
                  <div>
                    <label style={labelStyle}><FiMapPin size={12} /> Address</label>
                    <input
                      style={inputStyle}
                      placeholder="City, Country"
                      {...register("adress")}
                    />
                  </div>

                </div>

                {/* ── Actions ── */}
                <div style={{ display:"flex", justifyContent:"flex-end", gap:12, marginTop:28 }}>
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={isSaving}
                    style={cancelBtn}
                    onMouseEnter={e => e.currentTarget.style.background="#f1f5f9"}
                    onMouseLeave={e => e.currentTarget.style.background="#fff"}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit(onSubmit)}
                    disabled={isSaving}
                    style={saveBtn(isSaving)}
                    onMouseEnter={e => { if(!isSaving) e.currentTarget.style.background="#4338ca"; }}
                    onMouseLeave={e => { if(!isSaving) e.currentTarget.style.background="#4f46e5"; }}
                  >
                    {isSaving ? (
                      <span style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <span style={spinner} /> Saving…
                      </span>
                    ) : "Save Changes"}
                  </button>
                </div>
              </div>

            </div>
          </div>
        </>,
        document.body
      )
    : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{
          background:"none", border:"none", cursor:"pointer",
          color:"#4f46e5", fontSize:20, display:"flex", alignItems:"center",
          transition:"transform .2s, color .2s",
        }}
        title="Edit profile"
        onMouseEnter={e => { e.currentTarget.style.transform="scale(1.2)"; e.currentTarget.style.color="#7c3aed"; }}
        onMouseLeave={e => { e.currentTarget.style.transform="scale(1)"; e.currentTarget.style.color="#4f46e5"; }}
      >
        <TbEditCircle />
      </button>
      {modal}
    </>
  );
};

/* ── Shared style constants ── */
const labelStyle = {
  display:"flex", alignItems:"center", gap:5,
  fontSize:12, fontWeight:600, color:"#475569",
  marginBottom:6, textTransform:"uppercase", letterSpacing:.6,
};

const inputStyle = {
  width:"100%", padding:"10px 14px",
  border:"1.5px solid #e2e8f0", borderRadius:10,
  fontSize:14, color:"#1e293b",
  outline:"none", background:"#fff",
  transition:"border-color .2s, box-shadow .2s",
  boxSizing:"border-box",
  fontFamily:"inherit",
};

const errStyle = { fontSize:11, color:"#ef4444", marginTop:4 };

const cancelBtn = {
  padding:"10px 24px", borderRadius:10, border:"1.5px solid #e2e8f0",
  background:"#fff", color:"#64748b", fontSize:14, fontWeight:500,
  cursor:"pointer", transition:"background .2s",
};

const saveBtn = (saving) => ({
  padding:"10px 28px", borderRadius:10, border:"none",
  background: saving ? "#818cf8" : "#4f46e5",
  color:"#fff", fontSize:14, fontWeight:600,
  cursor: saving ? "not-allowed" : "pointer",
  transition:"background .2s",
  minWidth:130,
});

const spinner = {
  display:"inline-block", width:14, height:14,
  border:"2px solid rgba(255,255,255,.4)",
  borderTopColor:"#fff", borderRadius:"50%",
  animation:"spin 0.7s linear infinite",
};

export default ProfileEdit;
