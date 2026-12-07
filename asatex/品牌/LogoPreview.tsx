import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
export const LogoPreview: React.FC = () => (
  <AbsoluteFill style={{ background: "#f3eefa", flexDirection: "row", alignItems: "center", justifyContent: "space-around", padding: 40 }}>
    {["logo-line.svg", "logo-color.svg", "logo-simple.svg"].map((f) => <Img key={f} src={staticFile("logo/" + f)} style={{ width: 560, height: 560 }} />)}
    <div style={{ position: "absolute", right: 60, bottom: 60, display: "flex", gap: 24, alignItems: "center" }}>
      <Img src={staticFile("logo/logo-simple.svg")} style={{ width: 32, height: 32 }} />
      <Img src={staticFile("logo/logo-simple.svg")} style={{ width: 64, height: 64 }} />
      <Img src={staticFile("logo/logo-line.svg")} style={{ width: 64, height: 64 }} />
    </div>
  </AbsoluteFill>
);
