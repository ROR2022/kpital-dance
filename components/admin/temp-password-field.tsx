'use client'

import { useId, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

/**
 * Campo opcional para que el admin dicte la contraseña temporal en vez de que se autogenere.
 * Si el checkbox queda marcado (por defecto) no se envía `password` y el servidor la genera
 * como siempre.
 */
export function TempPasswordField({ error }: { error?: string }) {
  const [auto, setAuto] = useState(true)
  const inputId = useId()

  return (
    <div className="grid gap-1.5">
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={auto}
          onChange={(event) => setAuto(event.target.checked)}
          className="size-4 rounded border-input"
        />
        Generar contraseña temporal automáticamente
      </label>
      {!auto && (
        <div className="grid gap-1.5">
          <Label htmlFor={inputId}>Contraseña temporal</Label>
          <Input
            id={inputId}
            name="password"
            type="text"
            autoComplete="off"
            placeholder="Mínimo 8 caracteres"
            aria-invalid={error ? true : undefined}
            className="max-w-sm font-mono"
          />
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
      )}
    </div>
  )
}
