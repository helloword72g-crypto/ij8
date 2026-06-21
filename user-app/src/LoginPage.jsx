import { useState } from "react";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "./firebase";

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Inter',sans-serif;overflow:hidden}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-18px)}}
  @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
  @keyframes glow{0%,100%{box-shadow:0 0 20px rgba(24,71,240,.4)}50%{box-shadow:0 0 40px rgba(24,71,240,.8),0 0 80px rgba(24,71,240,.3)}}
  @keyframes bg-pan{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
  .float{animation:float 4s ease-in-out infinite}
  .float2{animation:float 5s ease-in-out infinite .8s}
  .float3{animation:float 3.5s ease-in-out infinite 1.5s}
  .fade-up{animation:fadeUp .6s cubic-bezier(.4,0,.2,1) forwards}
  .fade-up-2{animation:fadeUp .6s cubic-bezier(.4,0,.2,1) .15s forwards;opacity:0}
  .fade-up-3{animation:fadeUp .6s cubic-bezier(.4,0,.2,1) .3s forwards;opacity:0}
  .fade-up-4{animation:fadeUp .6s cubic-bezier(.4,0,.2,1) .45s forwards;opacity:0}
  .fade-up-5{animation:fadeUp .6s cubic-bezier(.4,0,.2,1) .6s forwards;opacity:0}
  .glow-btn{animation:glow 2.5s ease-in-out infinite}
  .spin{animation:spin 1s linear infinite}
  .shimmer{background:linear-gradient(90deg,transparent 0%,rgba(255,255,255,.08) 50%,transparent 100%);background-size:200% 100%;animation:shimmer 2s infinite}
  .tap:active{transform:scale(.97);transition:transform .1s}
  .bg-animate{background:linear-gradient(-45deg,#0a1628,#0d1f3c,#0d35c8,#0a1628);background-size:400% 400%;animation:bg-pan 8s ease infinite}
`;

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState("");

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      await signInWithPopup(auth, googleProvider);
      // onAuthStateChanged in App.jsx will handle redirect
    } catch (err) {
      console.error(err);
      if (err.code === "auth/popup-closed-by-user") {
        setError("Login popup was closed. Please try again.");
      } else if (err.code === "auth/network-request-failed") {
        setError("Network error. Check your internet connection.");
      } else {
        setError("Login failed. Please try again.");
      }
      setLoading(false);
    }
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="bg-animate" style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", position:"relative", overflow:"hidden", fontFamily:"'Inter',sans-serif" }}>

        {/* Floating Orbs */}
        <div className="float" style={{ position:"absolute", top:"8%", left:"10%", width:220, height:220, borderRadius:"50%", background:"rgba(24,71,240,.12)", filter:"blur(40px)", pointerEvents:"none" }}/>
        <div className="float2" style={{ position:"absolute", bottom:"12%", right:"8%", width:280, height:280, borderRadius:"50%", background:"rgba(79,70,229,.1)", filter:"blur(50px)", pointerEvents:"none" }}/>
        <div className="float3" style={{ position:"absolute", top:"45%", right:"15%", width:140, height:140, borderRadius:"50%", background:"rgba(245,162,35,.08)", filter:"blur(30px)", pointerEvents:"none" }}/>
        <div style={{ position:"absolute", top:"20%", left:"60%", width:80, height:80, borderRadius:"50%", background:"rgba(16,185,129,.06)", filter:"blur(20px)", pointerEvents:"none" }}/>

        {/* Grid Lines */}
        <div style={{ position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(255,255,255,.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.02) 1px,transparent 1px)", backgroundSize:"60px 60px", pointerEvents:"none" }}/>

        {/* Main Card */}
        <div style={{ width:"100%", maxWidth:420, margin:"0 20px", position:"relative", zIndex:10 }}>

          {/* Logo Badge */}
          <div className="fade-up" style={{ textAlign:"center", marginBottom:32 }}>
            <div style={{ display:"inline-flex", alignItems:"center", gap:10, background:"rgba(255,255,255,.06)", borderRadius:20, padding:"10px 20px", border:"1px solid rgba(255,255,255,.1)", backdropFilter:"blur(12px)" }}>
              <div style={{ width:36, height:36, borderRadius:10, background:"linear-gradient(135deg,#1847F0,#4F46E5)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>⚡</div>
              <span style={{ fontSize:20, fontWeight:900, color:"#fff", letterSpacing:-0.5 }}>SwiftPay</span>
              <span style={{ background:"rgba(16,185,129,.2)", color:"#34D399", borderRadius:20, padding:"2px 10px", fontSize:10, fontWeight:700, letterSpacing:.5 }}>LIVE</span>
            </div>
          </div>

          {/* Card */}
          <div style={{ background:"rgba(255,255,255,.04)", backdropFilter:"blur(24px)", borderRadius:28, border:"1px solid rgba(255,255,255,.1)", padding:"36px 32px 32px", boxShadow:"0 32px 80px rgba(0,0,0,.4)" }}>

            {/* Headline */}
            <div className="fade-up-2" style={{ textAlign:"center", marginBottom:28 }}>
              <div style={{ fontSize:30, fontWeight:900, color:"#fff", lineHeight:1.15, marginBottom:10 }}>
                Welcome to<br/>
                <span style={{ background:"linear-gradient(135deg,#60A5FA,#818CF8,#A78BFA)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
                  SwiftPay Exchange
                </span>
              </div>
              <div style={{ fontSize:14, color:"rgba(255,255,255,.5)", lineHeight:1.6 }}>
                India's fastest P2P USDT ↔ INR platform.<br/>Sign in with Google to access your account.
              </div>
            </div>

            {/* Fund Rate Pills */}
            <div className="fade-up-3" style={{ display:"flex", gap:8, justifyContent:"center", marginBottom:28, flexWrap:"wrap" }}>
              {[
                { emoji:"🎮", label:"Gaming", rate:"₹105.5" },
                { emoji:"⚖️", label:"Mix",    rate:"₹107.1" },
                { emoji:"🔥", label:"High Risk", rate:"₹109.8" },
              ].map(f=>(
                <div key={f.label} style={{ background:"rgba(255,255,255,.06)", border:"1px solid rgba(255,255,255,.1)", borderRadius:22, padding:"6px 12px", display:"flex", alignItems:"center", gap:6 }}>
                  <span style={{ fontSize:14 }}>{f.emoji}</span>
                  <span style={{ fontSize:11, color:"rgba(255,255,255,.6)", fontWeight:500 }}>{f.label}</span>
                  <span style={{ fontSize:12, color:"#60A5FA", fontWeight:800 }}>{f.rate}</span>
                </div>
              ))}
            </div>

            {/* Google Sign-In Button */}
            <div className="fade-up-4">
              <button
                onClick={handleGoogleLogin}
                disabled={loading}
                className={loading ? "" : "tap glow-btn"}
                style={{
                  width:"100%", padding:"16px 20px", borderRadius:16,
                  background: loading ? "rgba(255,255,255,.05)" : "rgba(255,255,255,.97)",
                  border:"1px solid rgba(255,255,255,.15)",
                  cursor: loading ? "not-allowed" : "pointer",
                  display:"flex", alignItems:"center", justifyContent:"center", gap:12,
                  fontSize:15, fontWeight:700, color: loading ? "rgba(255,255,255,.4)" : "#1A1A2E",
                  transition:"all .25s", boxShadow: loading ? "none" : "0 4px 24px rgba(24,71,240,.35)",
                }}
              >
                {loading ? (
                  <>
                    <div className="spin" style={{ width:22, height:22, borderRadius:"50%", border:"2.5px solid rgba(255,255,255,.15)", borderTop:"2.5px solid #60A5FA" }}/>
                    <span style={{ color:"rgba(255,255,255,.5)" }}>Signing in...</span>
                  </>
                ) : (
                  <>
                    <svg width="22" height="22" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Continue with Google
                  </>
                )}
              </button>
            </div>

            {/* Error Message */}
            {error && (
              <div style={{ marginTop:14, background:"rgba(220,38,38,.15)", border:"1px solid rgba(220,38,38,.3)", borderRadius:12, padding:"10px 14px", textAlign:"center", fontSize:13, color:"#FCA5A5" }}>
                ⚠️ {error}
              </div>
            )}

            {/* Divider */}
            <div className="fade-up-5" style={{ margin:"20px 0", display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ flex:1, height:1, background:"rgba(255,255,255,.08)" }}/>
              <span style={{ fontSize:11, color:"rgba(255,255,255,.3)", fontWeight:500 }}>SECURED BY</span>
              <div style={{ flex:1, height:1, background:"rgba(255,255,255,.08)" }}/>
            </div>

            {/* Trust badges */}
            <div className="fade-up-5" style={{ display:"flex", justifyContent:"center", gap:16, flexWrap:"wrap" }}>
              {[
                { icon:"🔐", label:"Google OAuth 2.0" },
                { icon:"🔒", label:"SSL Encrypted" },
                { icon:"🛡️", label:"Firebase Auth" },
              ].map(b=>(
                <div key={b.label} style={{ display:"flex", alignItems:"center", gap:5 }}>
                  <span style={{ fontSize:13 }}>{b.icon}</span>
                  <span style={{ fontSize:11, color:"rgba(255,255,255,.3)", fontWeight:500 }}>{b.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="fade-up-5" style={{ textAlign:"center", marginTop:20, fontSize:11, color:"rgba(255,255,255,.25)", lineHeight:1.7 }}>
            By signing in you agree to our Terms of Service & Privacy Policy.<br/>
            SwiftPay © 2025 — All rights reserved.
          </div>
        </div>

        {/* Floating Stats (decorative) */}
        <div className="float" style={{ position:"absolute", top:"15%", right:"5%", background:"rgba(255,255,255,.04)", border:"1px solid rgba(255,255,255,.08)", borderRadius:16, padding:"12px 16px", backdropFilter:"blur(12px)", display:"none" }}>
          <div style={{ fontSize:10, color:"rgba(255,255,255,.4)", marginBottom:2 }}>24H VOLUME</div>
          <div style={{ fontSize:16, fontWeight:800, color:"#34D399" }}>₹24.6L</div>
        </div>
      </div>
    </>
  );
}
