import { useState, useEffect } from "react";
import type { Secret } from "../types";
import { vaultManager } from "../utils/vaultManager";
import { SecretList } from "../components/SecretList";
import { SecretForm } from "../components/SecretForm";
import { SearchBar } from "../components/SearchBar";
import { Header } from "../components/Header";

interface VaultPageProps {
  onLock: () => void;
}

export function VaultPage({ onLock }: VaultPageProps) {
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [filteredSecrets, setFilteredSecrets] = useState<Secret[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingSecret, setEditingSecret] = useState<Secret | null>(null);
  const [error, setError] = useState("");

  const loadSecrets = () => {
    try {
      const loadedSecrets = vaultManager.getSecrets();
      setSecrets(loadedSecrets);
      setFilteredSecrets(loadedSecrets);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load secrets");
    }
  };

  useEffect(() => {
    loadSecrets(); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  const handleCreateSecret = async (
    secretData: Omit<Secret, "id">
  ) => {
    try {
      await vaultManager.addSecret(secretData);
      loadSecrets();
      setIsCreating(false);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create secret");
    }
  };

  const handleUpdateSecret = async (
    id: string,
    updates: Partial<Omit<Secret, "id">>
  ) => {
    try {
      await vaultManager.updateSecret(id, updates);
      loadSecrets();
      setEditingSecret(null);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update secret");
    }
  };

  const handleDeleteSecret = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this secret?")) {
      return;
    }

    try {
      await vaultManager.deleteSecret(id);
      loadSecrets();
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete secret");
    }
  };

  const handleSearch = (query: string) => {
    if (!query.trim()) {
      setFilteredSecrets(secrets);
      return;
    }

    try {
      const results = vaultManager.searchSecrets(query);
      setFilteredSecrets(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
    }
  };

  const handleLock = () => {
    vaultManager.lockVault();
    onLock();
  };

  return (
    <div className="vault-container">
      <Header onLock={handleLock} secretCount={secrets.length} />

      <div className="vault-content">
        {error && (
          <div className="error-banner">
            {error}
            <button onClick={() => setError("")} className="error-close">
              ×
            </button>
          </div>
        )}

        <div className="vault-actions">
          <SearchBar onSearch={handleSearch} />
          <button
            className="btn-primary"
            onClick={() => setIsCreating(true)}
            disabled={isCreating || editingSecret !== null}
          >
            + New Secret
          </button>
        </div>

        {isCreating && (
          <SecretForm
            onSubmit={handleCreateSecret}
            onCancel={() => setIsCreating(false)}
          />
        )}

        {editingSecret && (
          <SecretForm
            secret={editingSecret}
            onSubmit={(data) => handleUpdateSecret(editingSecret.id, data)}
            onCancel={() => setEditingSecret(null)}
          />
        )}

        <SecretList
          secrets={filteredSecrets}
          onEdit={setEditingSecret}
          onDelete={handleDeleteSecret}
        />

        {secrets.length === 0 && !isCreating && (
          <div className="empty-state">
            <div className="empty-icon">
              <svg
                stroke="currentColor"
                fill="currentColor"
                stroke-width="0"
                viewBox="0 0 16 16"
                height="3rem"
                width="3rem"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fill-rule="evenodd"
                  d="M8 0c-.69 0-1.843.265-2.928.56-1.11.3-2.229.655-2.887.87a1.54 1.54 0 0 0-1.044 1.262c-.596 4.477.787 7.795 2.465 9.99a11.8 11.8 0 0 0 2.517 2.453c.386.273.744.482 1.048.625.28.132.581.24.829.24s.548-.108.829-.24a7 7 0 0 0 1.048-.625 11.8 11.8 0 0 0 2.517-2.453c1.678-2.195 3.061-5.513 2.465-9.99a1.54 1.54 0 0 0-1.044-1.263 63 63 0 0 0-2.887-.87C9.843.266 8.69 0 8 0m0 5a1.5 1.5 0 0 1 .5 2.915l.385 1.99a.5.5 0 0 1-.491.595h-.788a.5.5 0 0 1-.49-.595l.384-1.99A1.5 1.5 0 0 1 8 5"
                ></path>
              </svg>
            </div>
            <h2>No secrets yet</h2>
            <p>Create your first secret to get started</p>
            <button className="btn-primary" onClick={() => setIsCreating(true)}>
              Create Secret
            </button>
          </div>
        )}

        {secrets.length > 0 && filteredSecrets.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">
              <svg
                stroke="currentColor"
                fill="currentColor"
                stroke-width="0"
                viewBox="0 0 24 24"
                height="3rem"
                width="3rem"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M11 2C15.968 2 20 6.032 20 11C20 15.968 15.968 20 11 20C6.032 20 2 15.968 2 11C2 6.032 6.032 2 11 2ZM19.4853 18.0711L22.3137 20.8995L20.8995 22.3137L18.0711 19.4853L19.4853 18.0711Z"></path>
              </svg>
            </div>
            <h2>No matching secrets</h2>
            <p>Try a different search term</p>
          </div>
        )}
      </div>
    </div>
  );
}
