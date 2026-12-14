"use client";

import { useState } from "react";

// Confirms the phone + Web NFC setup actually works before relying on it in the real app.
// Web NFC only works in Chrome on Android, over HTTPS. There is no equivalent on iPhone.
export default function NfcTestPage() {
  const [result, setResult] = useState<string>("");
  const [manualCode, setManualCode] = useState("");

  async function startScan() {
    setResult("Scanning... tap a card now.");

    if (!("NDEFReader" in window)) {
      setResult("Web NFC not supported on this browser/device. Use the manual code below instead.");
      return;
    }

    try {
      // @ts-expect-error - NDEFReader isn't in TypeScript's default DOM types yet
      const ndef = new NDEFReader();
      await ndef.scan();
      ndef.onreading = (event: { serialNumber: string }) => {
        setResult(`Tag read! Serial number: ${event.serialNumber}`);
      };
      ndef.onreadingerror = () => {
        setResult("Could not read that tag, try again.");
      };
    } catch (err) {
      setResult(`NFC error: ${err instanceof Error ? err.message : "unknown error"}`);
    }
  }

  return (
    <main style={{ padding: 24, maxWidth: 400, margin: "0 auto" }}>
      <h1>NFC Test</h1>
      <p>Tests whether this phone + browser can read NFC tags.</p>

      <button onClick={startScan} style={{ padding: "12px 24px", fontSize: 16 }}>
        Start scanning
      </button>

      <p style={{ marginTop: 16, fontWeight: "bold" }}>{result}</p>

      <hr style={{ margin: "24px 0" }} />

      <h2>Manual fallback (works on any device)</h2>
      <input
        value={manualCode}
        onChange={(e) => setManualCode(e.target.value)}
        placeholder="Enter code manually"
        style={{ padding: 8, fontSize: 16, width: "100%" }}
      />
      <button
        onClick={() => setResult(`Manual code entered: ${manualCode}`)}
        style={{ padding: "8px 16px", marginTop: 8 }}
      >
        Submit code
      </button>
    </main>
  );
}