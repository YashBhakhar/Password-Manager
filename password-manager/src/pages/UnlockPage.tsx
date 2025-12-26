import { useState } from "react";
import { vaultManager } from "../utils/vaultManager";
import { isVaultInitialized } from "../utils/storage";
import { validatePasswordStrength } from "../utils/helpers";

interface UnlockPageProps {
  onUnlock: () => void;
}

export function UnlockPage({ onUnlock }: UnlockPageProps) {
  const [masterPassword, setMasterPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const isInitialized = isVaultInitialized();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (isInitialized) {
        await vaultManager.unlockVault(masterPassword);
        onUnlock();
      } else {
        if (masterPassword !== confirmPassword) {
          setError("Passwords do not match");
          setIsLoading(false);
          return;
        }

        const validation = validatePasswordStrength(masterPassword);
        if (!validation.isValid) {
          setError(validation.feedback.join(", "));
          setIsLoading(false);
          return;
        }

        await vaultManager.initializeVault(masterPassword);
        onUnlock();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const passwordValidation = !isInitialized
    ? validatePasswordStrength(masterPassword)
    : null;

  return (
    <div className="unlock-container">
      <div className="unlock-card">
        <div className="unlock-header">
          <div className="lock-icon">
            <svg
              stroke="currentColor"
              fill="currentColor"
              stroke-width="0"
              viewBox="0 0 16 16"
              height="1em"
              width="1em"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fill-rule="evenodd"
                d="M8 0c-.69 0-1.843.265-2.928.56-1.11.3-2.229.655-2.887.87a1.54 1.54 0 0 0-1.044 1.262c-.596 4.477.787 7.795 2.465 9.99a11.8 11.8 0 0 0 2.517 2.453c.386.273.744.482 1.048.625.28.132.581.24.829.24s.548-.108.829-.24a7 7 0 0 0 1.048-.625 11.8 11.8 0 0 0 2.517-2.453c1.678-2.195 3.061-5.513 2.465-9.99a1.54 1.54 0 0 0-1.044-1.263 63 63 0 0 0-2.887-.87C9.843.266 8.69 0 8 0m0 5a1.5 1.5 0 0 1 .5 2.915l.385 1.99a.5.5 0 0 1-.491.595h-.788a.5.5 0 0 1-.49-.595l.384-1.99A1.5 1.5 0 0 1 8 5"
              ></path>
            </svg>
          </div>
          <h1>Secure Vault</h1>
          <p className="subtitle">
            {isInitialized
              ? "Enter your master password to unlock"
              : "Create a master password to get started"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="unlock-form">
          <div className="form-group">
            <label htmlFor="masterPassword">
              {isInitialized ? "Master Password" : "Create Master Password"}
            </label>
            <input
              type="password"
              id="masterPassword"
              value={masterPassword}
              onChange={(e) => setMasterPassword(e.target.value)}
              placeholder="Enter master password"
              required
              autoFocus
              disabled={isLoading}
            />
          </div>

          {!isInitialized && (
            <>
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Master Password</label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm master password"
                  required
                  disabled={isLoading}
                />
              </div>

              {masterPassword && passwordValidation && (
                <div
                  className={`password-strength strength-${passwordValidation.strength}`}
                >
                  <div className="strength-bar">
                    <div className="strength-fill"></div>
                  </div>
                  <p className="strength-text">
                    Password strength:{" "}
                    {passwordValidation.strength.replace("-", " ")}
                  </p>
                  {passwordValidation.feedback.length > 0 && (
                    <ul className="strength-feedback">
                      {passwordValidation.feedback.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </>
          )}

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading
              ? "Please wait..."
              : isInitialized
              ? "Unlock Vault"
              : "Create Vault"}
          </button>
        </form>

        <div className="unlock-footer">
          <p className="security-note flex-inline">
            <svg
              stroke="currentColor"
              fill="currentColor"
              stroke-width="0"
              viewBox="0 0 16 16"
              height="1em"
              width="1em"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fill-rule="evenodd"
                d="M8 0c-.69 0-1.843.265-2.928.56-1.11.3-2.229.655-2.887.87a1.54 1.54 0 0 0-1.044 1.262c-.596 4.477.787 7.795 2.465 9.99a11.8 11.8 0 0 0 2.517 2.453c.386.273.744.482 1.048.625.28.132.581.24.829.24s.548-.108.829-.24a7 7 0 0 0 1.048-.625 11.8 11.8 0 0 0 2.517-2.453c1.678-2.195 3.061-5.513 2.465-9.99a1.54 1.54 0 0 0-1.044-1.263 63 63 0 0 0-2.887-.87C9.843.266 8.69 0 8 0m0 5a1.5 1.5 0 0 1 .5 2.915l.385 1.99a.5.5 0 0 1-.491.595h-.788a.5.5 0 0 1-.49-.595l.384-1.99A1.5 1.5 0 0 1 8 5"
              ></path>
            </svg>{" "}
            Your data is encrypted using AES-256-GCM encryption
          </p>
          <p className="security-note flex-inline">
            <svg
              stroke="currentColor"
              fill="currentColor"
              stroke-width="0"
              viewBox="0 0 512 512"
              height="1em"
              width="1em"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M449.07 399.08 278.64 82.58c-12.08-22.44-44.26-22.44-56.35 0L51.87 399.08A32 32 0 0 0 80 446.25h340.89a32 32 0 0 0 28.18-47.17zm-198.6-1.83a20 20 0 1 1 20-20 20 20 0 0 1-20 20zm21.72-201.15-5.74 122a16 16 0 0 1-32 0l-5.74-121.95a21.73 21.73 0 0 1 21.5-22.69h.21a21.74 21.74 0 0 1 21.73 22.7z"></path>
            </svg>
            Never share your master password
          </p>
        </div>
      </div>
    </div>
  );
}
