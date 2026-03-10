import React, { useEffect } from "react";
import Confetti from "react-confetti";
import { Button } from "antd";
import "./ThankYou.css";

export default function ThankYouPage() {
  // 🎉 Auto confetti timeout
  const [confetti, setConfetti] = React.useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setConfetti(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="thankyou-container">
      {confetti && <Confetti numberOfPieces={250} />}

      <h2 className="cf-review-title">🎉 Thank You!</h2>

      <p className="thankyou-subtext">
        Your booking request has been submitted successfully.
      </p>

      <p className="cf-thank-message">
        Our team will contact you shortly with confirmation details.
      </p>

      <div className="cf-buttons">
        <Button
          className="cf-btn-next"
          onClick={() => (window.location.href = "/")}
        >
          Back To Home →
        </Button>
      </div>
    </div>
  );
}
