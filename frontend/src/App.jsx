import {useState} from "react";
import axios from "axios";
import QRCode from "react-qr-code";

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

function App() {
  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const handleShorten = async () => {
    if (!url) return;
    setError("");
    try {
      const res = await axios.post(`${API_BASE_URL}/shorten`, {
        originalUrl: url,
      });

      const newShortUrl = res.data.shortUrl;
      if (!newShortUrl) {
        throw new Error("Invalid server response");
      }

      setShortUrl(newShortUrl);
      setCopied(false);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Something went wrong");
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 gap-6">
      <h1 className="text-4xl font-bold mb-4 text-center">URL Shortener</h1>

      <div className="flex flex-col gap-3 w-full max-w-xl">
        <input
          type="text"
          className="input input-success"
          placeholder="Enter long URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button onClick={handleShorten} className="btn btn-primary w-full">
          Shorten
        </button>
      </div>

      {error && (
        <p className="text-red-600 font-medium mt-3">{error}</p>
      )}

      {shortUrl && (
        <div className="flex flex-col items-center max-w-xl w-full mt-6">
          <p className="font-medium mb-2">Your short link:</p>
          <a className="link link-primary break-all" href={shortUrl}>
            {shortUrl}
          </a>

          {/* ✅ Fixed: handleCopy instead of hand */}
          <button
            onClick={handleCopy}
            className={`btn mt-2 w-full ${copied ? "btn-success" : "btn-secondary"}`}
          >
            {copied ? "Copied!" : "Copy"}
          </button>

          <div className="bg-white p-4 rounded-lg shadow mt-6">
            <p className="mb-2 text-center font-semibold text-gray-800">
              Scan QR Code:
            </p>
            <QRCode value={shortUrl} size={180} />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;