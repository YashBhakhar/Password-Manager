import type { Secret } from '../types';
import { SecretItem } from './SecretItem';

interface SecretListProps {
  secrets: Secret[];
  onEdit: (secret: Secret) => void;
  onDelete: (id: string) => void;
}

export function SecretList({ secrets, onEdit, onDelete }: SecretListProps) {
  if (secrets.length === 0) {
    return null;
  }

  return (
    <div className="secret-list">
      {secrets.map((secret) => (
        <SecretItem
          key={secret.id}
          secret={secret}
          onEdit={() => onEdit(secret)}
          onDelete={() => onDelete(secret.id)}
        />
      ))}
    </div>
  );
}
