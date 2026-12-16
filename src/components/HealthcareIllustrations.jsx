import React from 'react';

export function HeroHealthcareIllustration() {
  return (
    <svg
      viewBox="0 0 520 420"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-auto w-full max-w-lg drop-shadow-sm"
      role="img"
      aria-label="Illustration connecting voluntary blood donors with hospitals and patients"
    >
      {/* Soft background blobs */}
      <circle cx="275" cy="205" r="170" fill="#FEE2E2" fillOpacity="0.65" />
      <circle cx="150" cy="140" r="95" fill="#E2E8F0" fillOpacity="0.55" />
      <circle cx="385" cy="295" r="85" fill="#DBEAFE" fillOpacity="0.55" />

      {/* Main Network Card */}
      <rect x="65" y="55" width="390" height="290" rx="26" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />

      {/* Header bar */}
      <rect x="85" y="75" width="350" height="44" rx="12" fill="#F8FAFC" />
      <circle cx="109" cy="97" r="10" fill="#C62828" />
      <path d="M109 91v12M103 97h12" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="128" y="89" width="130" height="7" rx="3.5" fill="#172B4D" />
      <rect x="128" y="101" width="84" height="5" rx="2.5" fill="#94A3B8" />
      <rect x="342" y="86" width="80" height="22" rx="11" fill="#FEE2E2" />
      <text x="382" y="101" textAnchor="middle" fill="#C62828" fontSize="10" fontWeight="700" fontFamily="sans-serif">
        24x7 LIVE
      </text>

      {/* Central Blood Drop Emblem */}
      <path
        d="M260 135C260 135 216 184 216 215C216 239.3 235.7 259 260 259C284.3 259 304 239.3 304 215C304 184 260 135 260 135Z"
        fill="#C62828"
      />
      {/* Heartbeat pulse line inside drop */}
      <path
        d="M230 216H244L251 200L260 232L268 209L274 216H290"
        stroke="#FFFFFF"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Connecting dashed arcs */}
      <path d="M150 205C175 190 192 195 212 206" stroke="#CBD5E1" strokeWidth="2.5" strokeDasharray="5 5" />
      <path d="M308 206C328 195 345 190 370 205" stroke="#CBD5E1" strokeWidth="2.5" strokeDasharray="5 5" />

      {/* Left Node: Voluntary Donor */}
      <rect x="86" y="175" width="76" height="86" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="124" cy="202" r="14" fill="#172B4D" />
      <path d="M104 238C104 227 113 220 124 220C135 220 144 227 144 238" fill="#172B4D" />
      <rect x="98" y="244" width="52" height="10" rx="5" fill="#DCFCE7" />
      <text x="124" y="252" textAnchor="middle" fill="#15803D" fontSize="8" fontWeight="700" fontFamily="sans-serif">
        DONOR
      </text>

      {/* Right Node: Hospital / Patient */}
      <rect x="358" y="175" width="76" height="86" rx="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="380" y="191" width="32" height="34" rx="6" fill="#172B4D" />
      <path d="M396 199v18M387 208h18" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      <rect x="369" y="244" width="54" height="10" rx="5" fill="#FEE2E2" />
      <text x="396" y="252" textAnchor="middle" fill="#C62828" fontSize="8" fontWeight="700" fontFamily="sans-serif">
        HOSPITAL
      </text>

      {/* Bottom Metric Chips */}
      <rect x="90" y="282" width="106" height="44" rx="12" fill="#FEF2F2" stroke="#FECACA" />
      <text x="143" y="301" textAnchor="middle" fill="#C62828" fontSize="11" fontWeight="800" fontFamily="sans-serif">
        O+ • A+ • B-
      </text>
      <text x="143" y="316" textAnchor="middle" fill="#64748B" fontSize="9" fontWeight="600" fontFamily="sans-serif">
        All 8 Blood Groups
      </text>

      <rect x="207" y="282" width="106" height="44" rx="12" fill="#F1F5F9" stroke="#CBD5E1" />
      <text x="260" y="301" textAnchor="middle" fill="#172B4D" fontSize="11" fontWeight="800" fontFamily="sans-serif">
        Rural + Urban
      </text>
      <text x="260" y="316" textAnchor="middle" fill="#64748B" fontSize="9" fontWeight="600" fontFamily="sans-serif">
        District Coverage
      </text>

      <rect x="324" y="282" width="106" height="44" rx="12" fill="#ECFDF5" stroke="#A7F3D0" />
      <text x="377" y="301" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="800" fontFamily="sans-serif">
        Verified Camps
      </text>
      <text x="377" y="316" textAnchor="middle" fill="#64748B" fontSize="9" fontWeight="600" fontFamily="sans-serif">
        Safe Collection
      </text>

      {/* Floating Emergency Alert Pill */}
      <rect x="135" y="355" width="250" height="42" rx="21" fill="#172B4D" />
      <circle cx="161" cy="376" r="8" fill="#C62828" />
      <circle cx="161" cy="376" r="3" fill="#FFFFFF" />
      <text x="178" y="373" fill="#FFFFFF" fontSize="10" fontWeight="700" fontFamily="sans-serif">
        1 Donation Can Save Up to 3 Lives
      </text>
      <text x="178" y="386" fill="#CBD5E1" fontSize="8.5" fontFamily="sans-serif">
        Red Cells • Platelets • Plasma Support
      </text>
    </svg>
  );
}

export function AwarenessIllustration() {
  return (
    <svg
      viewBox="0 0 360 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-auto w-full max-w-sm"
      role="img"
      aria-label="Blood donation safety and health check illustration"
    >
      <rect x="12" y="16" width="336" height="208" rx="24" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
      <circle cx="95" cy="116" r="56" fill="#FEE2E2" />
      <path
        d="M95 72C95 72 64 106 64 127C64 144.1 77.9 158 95 158C112.1 158 126 144.1 126 127C126 106 95 72 95 72Z"
        fill="#C62828"
      />
      <path d="M95 106v24M83 118h24" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />

      <rect x="172" y="54" width="146" height="34" rx="10" fill="#F8FAFC" stroke="#E2E8F0" />
      <circle cx="192" cy="71" r="8" fill="#DCFCE7" />
      <path d="M188 71l3 3 5-6" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <text x="208" y="75" fill="#172B4D" fontSize="11" fontWeight="700" fontFamily="sans-serif">
        Sterile Single-Use Kit
      </text>

      <rect x="172" y="102" width="146" height="34" rx="10" fill="#F8FAFC" stroke="#E2E8F0" />
      <circle cx="192" cy="119" r="8" fill="#DBEAFE" />
      <path d="M188 119l3 3 5-6" stroke="#1D4ED8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <text x="208" y="123" fill="#172B4D" fontSize="11" fontWeight="700" fontFamily="sans-serif">
        15-Min Safe Donation
      </text>

      <rect x="172" y="150" width="146" height="34" rx="10" fill="#F8FAFC" stroke="#E2E8F0" />
      <circle cx="192" cy="167" r="8" fill="#FEF3C7" />
      <path d="M188 167l3 3 5-6" stroke="#B45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <text x="208" y="171" fill="#172B4D" fontSize="11" fontWeight="700" fontFamily="sans-serif">
        90-Day Auto Recovery
      </text>
    </svg>
  );
}
