import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
const FONT = `@font-face{font-family:'MontLogo';src:url('${staticFile("showroom/Montserrat.ttf")}');font-weight:100 900;}`;
const Row: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 48, padding: "40px 70px", borderRadius: 40, background: dark ? "#160f38" : "#fff" }}>
    <Img src={staticFile("logo/logo-color.svg")} style={{ width: 300, height: 300 }} />
    <div>
      <div style={{ fontFamily: "MontLogo", fontWeight: 900, fontSize: 150, lineHeight: 1, letterSpacing: -3, background: "linear-gradient(90deg,#ff8fc8,#8a5cf0)", WebkitBackgroundClip: "text", color: "transparent" }}>FeelFul</div>
      <div style={{ fontFamily: "PingFang TC, sans-serif", fontWeight: 700, fontSize: 64, letterSpacing: 10, color: dark ? "#ffe7f4" : "#3b2466", marginTop: 14 }}>深呼吸，用遊戲學習</div>
    </div>
  </div>
);
export const LogoLockup: React.FC = () => (
  <AbsoluteFill style={{ background: "#efe8fa", flexDirection: "column", alignItems: "center", justifyContent: "space-evenly" }}>
    <style>{FONT}</style>
    <Row />
    <Row dark />
  </AbsoluteFill>
);
