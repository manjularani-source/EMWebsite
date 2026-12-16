import Image from "next/image";
import emblem from "@/assets/emblem.png";

export const Logo = () => (
  <div style={{ textAlign: "center" }}>
    <Image src={emblem} alt="" height={88} style={{ width: "auto", display: "block", margin: "0 auto" }} />
    <p style={{ fontSize: 22, fontWeight: 600, margin: "12px 0 0" }}>ExtraMile website</p>
  </div>
);
