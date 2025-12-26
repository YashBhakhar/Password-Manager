import { useState } from "react";
import type { Secret } from "../types";
import { generatePassword } from "../utils/crypto";

interface SecretFormProps {
  secret?: Secret;
  onSubmit: (data: Omit<Secret, "id">) => void;
  onCancel: () => void;
}

export function SecretForm({ secret, onSubmit, onCancel }: SecretFormProps) {
  const [formData, setFormData] = useState({
    name: secret?.name || "",
    username: secret?.username || "",
    password: secret?.password || "",
    notes: secret?.notes || "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [generatorOptions, setGeneratorOptions] = useState({
    length: 16,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleGeneratorOptionChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value, type, checked } = e.target;
    setGeneratorOptions({
      ...generatorOptions,
      [name]: type === "checkbox" ? checked : parseInt(value),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleGeneratePassword = () => {
    const generated = generatePassword(
      generatorOptions.length,
      generatorOptions
    );
    setFormData({ ...formData, password: generated });
  };

  return (
    <div className="secret-form-container">
      <div className="secret-form-card">
        <h2>{secret ? "Edit Secret" : "New Secret"}</h2>

        <form onSubmit={handleSubmit} className="secret-form">
          <div className="form-group">
            <label htmlFor="name">Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Gmail, GitHub, AWS"
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="username">Username *</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="e.g., user@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <div className="password-input-group">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="btn-icon"
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg
                    stroke="currentColor"
                    fill="currentColor"
                    stroke-width="0"
                    viewBox="0 0 1024 1024"
                    height="1em"
                    width="1em"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <clipPath>
                        <path
                          fill="none"
                          d="M124-288l388-672 388 672H124z"
                          clip-rule="evenodd"
                        ></path>
                      </clipPath>
                    </defs>
                    <path d="M508 624a112 112 0 0 0 112-112c0-3.28-.15-6.53-.43-9.74L498.26 623.57c3.21.28 6.45.43 9.74.43zm370.72-458.44L836 122.88a8 8 0 0 0-11.31 0L715.37 232.23Q624.91 186 512 186q-288.3 0-430.2 300.3a60.3 60.3 0 0 0 0 51.5q56.7 119.43 136.55 191.45L112.56 835a8 8 0 0 0 0 11.31L155.25 889a8 8 0 0 0 11.31 0l712.16-712.12a8 8 0 0 0 0-11.32zM332 512a176 176 0 0 1 258.88-155.28l-48.62 48.62a112.08 112.08 0 0 0-140.92 140.92l-48.62 48.62A175.09 175.09 0 0 1 332 512z"></path>
                    <path d="M942.2 486.2Q889.4 375 816.51 304.85L672.37 449A176.08 176.08 0 0 1 445 676.37L322.74 798.63Q407.82 838 512 838q288.3 0 430.2-300.3a60.29 60.29 0 0 0 0-51.5z"></path>
                  </svg>
                ) : (
                  <svg
                    stroke="currentColor"
                    fill="currentColor"
                    stroke-width="0"
                    viewBox="0 0 1024 1024"
                    height="1em"
                    width="1em"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M396 512a112 112 0 1 0 224 0 112 112 0 1 0-224 0zm546.2-25.8C847.4 286.5 704.1 186 512 186c-192.2 0-335.4 100.5-430.2 300.3a60.3 60.3 0 0 0 0 51.5C176.6 737.5 319.9 838 512 838c192.2 0 335.4-100.5 430.2-300.3 7.7-16.2 7.7-35 0-51.5zM508 688c-97.2 0-176-78.8-176-176s78.8-176 176-176 176 78.8 176 176-78.8 176-176 176z"></path>
                  </svg>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowGenerator(!showGenerator)}
                className="btn-icon"
                title="Password generator"
              >
                <svg
                  stroke="currentColor"
                  fill="currentColor"
                  stroke-width="0"
                  viewBox="0 0 512 512"
                  height="1em"
                  width="1em"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M48 366.92 240 480V284L48 170zM192 288c8.84 0 16 10.75 16 24s-7.16 24-16 24-16-10.75-16-24 7.16-24 16-24zm-96 32c8.84 0 16 10.75 16 24s-7.16 24-16 24-16-10.75-16-24 7.16-24 16-24zm176-36v196l192-113.08V170zm48 140c-8.84 0-16-10.75-16-24s7.16-24 16-24 16 10.75 16 24-7.16 24-16 24zm0-88c-8.84 0-16-10.75-16-24s7.16-24 16-24 16 10.75 16 24-7.16 24-16 24zm96 32c-8.84 0-16-10.75-16-24s7.16-24 16-24 16 10.75 16 24-7.16 24-16 24zm0-88c-8.84 0-16-10.75-16-24s7.16-24 16-24 16 10.75 16 24-7.16 24-16 24zm32 77.64zM256 32 64 144l192 112 192-112zm0 120c-13.25 0-24-7.16-24-16s10.75-16 24-16 24 7.16 24 16-10.75 16-24 16z"></path>
                </svg>
              </button>
            </div>
          </div>

          {showGenerator && (
            <div className="password-generator">
              <h3>Password Generator</h3>
              <div className="generator-options">
                <div className="form-group">
                  <label htmlFor="length">
                    Length: {generatorOptions.length}
                  </label>
                  <input
                    type="range"
                    id="length"
                    name="length"
                    min="8"
                    max="32"
                    value={generatorOptions.length}
                    onChange={handleGeneratorOptionChange}
                  />
                </div>
                <div className="checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      name="uppercase"
                      checked={generatorOptions.uppercase}
                      onChange={handleGeneratorOptionChange}
                    />
                    Uppercase (A-Z)
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      name="lowercase"
                      checked={generatorOptions.lowercase}
                      onChange={handleGeneratorOptionChange}
                    />
                    Lowercase (a-z)
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      name="numbers"
                      checked={generatorOptions.numbers}
                      onChange={handleGeneratorOptionChange}
                    />
                    Numbers (0-9)
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      name="symbols"
                      checked={generatorOptions.symbols}
                      onChange={handleGeneratorOptionChange}
                    />
                    Symbols (!@#$...)
                  </label>
                </div>
              </div>
              <button
                type="button"
                onClick={handleGeneratePassword}
                className="btn-secondary"
              >
                Generate Password
              </button>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="notes">Notes (optional)</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Additional notes..."
              rows={4}
            />
          </div>

          <div className="form-actions">
            <button type="button" onClick={onCancel} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {secret ? "Update Secret" : "Create Secret"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
