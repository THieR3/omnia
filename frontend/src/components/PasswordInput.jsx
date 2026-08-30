import { useState } from 'react'

export default function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete,
  required,
  autoFocus,
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="password-field-wrap">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        className="field-input"
        style={{ marginBottom: 0, paddingRight: 44 }}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        autoFocus={autoFocus}
      />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        aria-pressed={visible}
      >
        {visible ? '🙈' : '👁️'}
      </button>
    </div>
  )
}
