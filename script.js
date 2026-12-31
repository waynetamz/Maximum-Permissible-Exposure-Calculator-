// ---------- Correction Factors (Table 3) ----------
function C1(t) { return 5.6e3 * Math.pow(t, 0.25); }
function C2(lambda) { return Math.pow(10, 0.02 * (lambda - 295)); }
function C4(lambda) {
  if (lambda >= 700 && lambda < 1050) return Math.pow(10, 0.002 * (lambda - 700));
  if (lambda >= 1050 && lambda < 1400) return 5;
  return 1;
}

// ---------- Formatting ----------
function fmt(n) {
  if (n == null || Number.isNaN(n)) return "—";
  const a = Math.abs(n);
  if (a !== 0 && (a < 1e-3 || a >= 1e5)) return n.toExponential(3);
  return Number(n.toFixed(6));
}

// ---------- Main Lookup ----------
function mpeLookup(lambda, t) {
  let value = null, unit = null, formula = "";

  // -------- Table A: 180 – 1400 nm --------
  if (lambda >= 180 && lambda < 302.5) {
    value = 30; unit = "J/m²"; formula = "30 J/m² (fixed)";
  }
  else if (lambda >= 302.5 && lambda < 315) {
    if (t < 1e-9) { value = 3e10; unit = "W/m²"; formula = "3×10¹⁰ W/m²"; }
    else if (t < 1e-3) { value = C1(t); unit = "J/m²"; formula = `C₁ = 5.6×10³·t^0.25`; }
    else { value = C2(lambda); unit = "J/m²"; formula = `C₂ = 10^(0.02·(λ−295))`; }
  }
  else if (lambda >= 315 && lambda < 400) {
    if (t < 1e-3) { value = C1(t); unit = "J/m²"; formula = `C₁ = 5.6×10³·t^0.25`; }
    else if (t <= 10) { value = 1e4; unit = "J/m²"; formula = "10⁴ J/m²"; }
    else { value = 10; unit = "W/m²"; formula = "10 W/m²"; }
  }
  else if (lambda >= 400 && lambda < 700) {
    if (t < 1e-9) { value = 2e11; unit = "W/m²"; formula = "2×10¹¹ W/m²"; }
    else if (t < 1e-3) { value = 200; unit = "J/m²"; formula = "200 J/m²"; }
    else if (t <= 10) { value = 1.1e4 * Math.pow(t, 0.25); unit = "J/m²"; formula = "1.1×10⁴·t^0.25"; }
    else { value = 2000; unit = "W/m²"; formula = "2000 W/m²"; }
  }
  else if (lambda >= 700 && lambda < 1400) {
    const c4 = C4(lambda);
    if (t < 1e-9) { value = 2e11 * c4; unit = "W/m²"; formula = "2×10¹¹·C₄"; }
    else if (t < 1e-3) { value = 200 * c4; unit = "J/m²"; formula = "200·C₄"; }
    else if (t <= 10) { value = 1.1e4 * c4 * Math.pow(t, 0.25); unit = "J/m²"; formula = "1.1×10⁴·C₄·t^0.25"; }
    else { value = 2000 * c4; unit = "W/m²"; formula = "2000·C₄"; }
  }

  // -------- Table B: 1400 – 1,000,000 nm --------
  else if (lambda >= 1400 && lambda < 1500) {
    if (t < 1e-9) { value = 1e12; unit = "W/m²"; formula = "10¹² W/m²"; }
    else if (t < 1e-3) { value = 1e3; unit = "J/m²"; formula = "10³ J/m²"; }
    else if (t <= 10) { value = 5600 * Math.pow(t, 0.25); unit = "J/m²"; formula = "5600·t^0.25"; }
    else { value = 1000; unit = "W/m²"; formula = "1000 W/m²"; }
  }
  else if (lambda >= 1500 && lambda < 1800) {
    if (t < 1e-9) { value = 1e13; unit = "W/m²"; formula = "10¹³ W/m²"; }
    else if (t < 1e-3) { value = 1e4; unit = "J/m²"; formula = "10⁴ J/m²"; }
    else if (t <= 10) { value = 1e4; unit = "J/m²"; formula = "10⁴ J/m²"; }
    else { value = 1000; unit = "W/m²"; formula = "1000 W/m²"; }
  }
  else if (lambda >= 1800 && lambda < 2600) {
    if (t < 1e-9) { value = 1e12; unit = "W/m²"; formula = "10¹² W/m²"; }
    else if (t < 1e-3) { value = 1e3; unit = "J/m²"; formula = "10³ J/m²"; }
    else if (t <= 10) { value = 5600 * Math.pow(t, 0.25); unit = "J/m²"; formula = "5600·t^0.25"; }
    else { value = 1000; unit = "W/m²"; formula = "1000 W/m²"; }
  }
  else if (lambda >= 2600 && lambda <= 1e6) {
    if (t < 1e-9) { value = 1e11; unit = "W/m²"; formula = "10¹¹ W/m²"; }
    else if (t < 1e-7) { value = 100; unit = "J/m²"; formula = "100 J/m²"; }
    else if (t < 1e-3) { value = 5600 * Math.pow(t, 0.25); unit = "J/m²"; formula = "5600·t^0.25"; }
    else if (t <= 3e4) { value = 1000; unit = "W/m²"; formula = "1000 W/m²"; }
  }

  return { value, unit, formula };
}

// ---------- UI Wiring ----------
document.getElementById("calc").addEventListener("click", () => {
  const wl = parseFloat(document.getElementById("wavelength").value);
  const t = parseFloat(document.getElementById("time").value);
  const out = document.getElementById("result");

  if (!Number.isFinite(wl) || wl < 180 || wl > 1e6) {
    out.textContent = "⚠️ Wavelength must be between 180 and 1,000,000 nm.";
    return;
  }
  if (!Number.isFinite(t) || t <= 0 || t > 3e4) {
    out.textContent = "⚠️ Exposure time must be >0 and ≤ 30,000 s.";
    return;
  }

  const res = mpeLookup(wl, t);
  if (res.value == null) {
    out.textContent = "❌ No rule defined for this wavelength/time.";
  } else {
    out.textContent = `Formula: ${res.formula}\nMPE = ${fmt(res.value)} ${res.unit}`;
  }
});
