# Secure Vault - Password Manager

A frontend password manager built with React and TypeScript. Uses the Web Crypto API to encrypt your passwords locally in the browser - no backend server needed.

## Features

- Store credentials (name, username, password, notes)
- AES-256-GCM encryption using Web Crypto API
- Master password protection with PBKDF2 key derivation
- Auto-locks on page refresh
- Create, edit, view, and delete secrets
- Password generator with customizable options
- Copy to clipboard (auto-clears after 30 seconds)
- Search by name or username
- Password strength indicator
- Works on mobile

## How It Works

Your master password goes through PBKDF2 (100,000 iterations) to create an encryption key. This key encrypts your secrets using AES-256-GCM before storing them in localStorage.

**Security details:**
- Only encrypted data is stored locally
- Master password is never saved (just a hash for verification)
- Secrets are decrypted in memory only when the vault is unlocked
- Everything gets cleared from memory when you lock the vault
- Each encryption uses a random IV
- Random salt for each vault


## Getting Started

**Prerequisites:** Node.js 18+ and a modern browser

```bash
npm install
npm run dev
```

To build for production:
```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Header.tsx      # Vault header with lock button
│   ├── SearchBar.tsx   # Real-time search component
│   ├── SecretForm.tsx  # Secret creation/editing form
│   ├── SecretItem.tsx  # Individual secret display
│   └── SecretList.tsx  # Secret list container
├── pages/              # Route-level components
│   ├── UnlockPage.tsx  # Authentication page
│   └── VaultPage.tsx   # Main vault interface
├── utils/              # Core business logic
│   ├── const.ts        # Configuration constants
│   ├── crypto.ts       # Web Crypto API implementation
│   ├── storage.ts      # localStorage abstraction
│   ├── vaultManager.ts # Vault operations manager
│   └── helpers.ts      # Utility functions
├── types/              # TypeScript type definitions
│   └── index.ts        # Shared interfaces
├── App.tsx             # Root component
├── App.css             # Application styles
└── main.tsx            # Application entry point
```

## Technical Decisions

**State Management:** Using React hooks with a VaultManager singleton. Keeps things simple without external state libraries.

**Architecture:** Components handle UI, VaultManager handles business logic, and crypto/storage utilities handle the low-level stuff.

**Security approach:**
- Never store plaintext anywhere
- Keep the encryption key away from React components
- Clear separation between encrypted and decrypted data

**TypeScript:** Strict mode enabled with proper types everywhere.

## Usage

**First time:** Create a master password (8+ characters recommended). The vault gets created and unlocked automatically.

**Adding secrets:** Click "New Secret", fill in the details, and optionally use the password generator for strong passwords.

**Managing secrets:**
- Click a secret to view details
- Click the clipboard icon to copy (auto-clears after 30s if you haven't copied something else)
- Edit or delete using the icons
- Use the search bar to filter

**Locking:** Click "Lock Vault" in the header, or just refresh the page - it auto-locks either way.

## Technical Details

**Crypto API:** Uses PBKDF2 for key derivation (100k iterations, SHA-256) and AES-GCM for encryption/decryption.

**Storage format:** Encrypted data, IV, and salt are stored in localStorage as base64. Master password hash is stored separately for verification.

## Security Notes

**What's protected:**
- Data theft from localStorage (everything is encrypted)
- Unauthorized access (master password required)
- Data tampering (authenticated encryption)
- Weak passwords (strength indicator + generator)
- Clipboard snooping (auto-clears after 30s)

## Limitations

- **No password recovery** - if you forget your master password, your data is gone
- Single user only, no sharing
- Everything is stored locally - no sync across devices
- localStorage has a ~5-10MB limit
- No secret history or versioning

This assumes you're using a secure browser on a trusted device.

## Testing

Basic things to test:
- Create vault, lock/unlock
- Add, edit, delete secrets
- Search and password generator
- Clipboard copy with auto-clear
- Page refresh auto-lock
- Wrong password handling