import { useEffect, useState } from "react";
import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import "./CookieConsent.css";

const API_BASE_URL = import.meta.env.VITE_API_URL;

function detectBrowser() {
  const ua = navigator.userAgent;
  if (ua.includes("Chrome")) return "Chrome";
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Safari")) return "Safari";
  if (ua.includes("Edge")) return "Edge";
  return "Unknown";
}

function detectOS() {
  const ua = navigator.userAgent;
  if (ua.includes("Win")) return "Windows";
  if (ua.includes("Mac")) return "MacOS";
  if (ua.includes("Android")) return "Android";
  if (ua.includes("iPhone")) return "iOS";
  return "Unknown";
}

function detectDeviceType() {
  const ua = navigator.userAgent.toLowerCase();
  if (/mobile|android|iphone|ipad/.test(ua)) return "Mobile";
  if (/tablet/.test(ua)) return "Tablet";
  return "Desktop";
}

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const decision = localStorage.getItem("cookieDecision");
    if (!decision) setShow(true);
  }, []);

  const storeDecision = async (accepted) => {
    const cookieId = localStorage.getItem("cookieId") || uuidv4();

    localStorage.setItem("cookieId", cookieId);
    localStorage.setItem("cookieDecision", accepted ? "accepted" : "denied");

    const payload = {
      cookie_id: cookieId,
      accepted,
      browser: detectBrowser(),
      os: detectOS(),
      device_type: detectDeviceType(),
      user_agent: navigator.userAgent,
      language: navigator.language,
      screen_resolution: `${window.screen.width}x${window.screen.height}`,
      referrer: document.referrer,
      site_page: window.location.href,
    };

    try {
      await axios.post(`${API_BASE_URL}/cookies/track`, payload);
    } catch (error) {
      console.warn("Cookie tracking failed");
    }

    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="cookie-banner">
      <p>
        We use cookies to improve your experience.{" "}
          {/* <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">
            Learn more
          </a> */}
      </p>

      <div className="cookie-actions">
        <button className="btn-outline" onClick={() => storeDecision(false)}>
          Deny
        </button>

        <button className="btn-primary" onClick={() => storeDecision(true)}>
          Accept All
        </button>
      </div>
    </div>
  );
}
