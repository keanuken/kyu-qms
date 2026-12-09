import { useState } from 'react'
import { Alert, Button, PasswordInput, Stack, TextInput } from '@mantine/core'
import { useAuth } from './auth.jsx'
import { useResource } from './api.js'
import classes from './LoginPage.module.css'

export default function LoginPage({ purpose }) {
  const { signIn } = useAuth()
  const settings = useResource('/settings')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError(null)
    try {
      await signIn(String(form.get('username')).trim(), String(form.get('password')))
    } catch (signInError) {
      setError(signInError.message)
      setBusy(false)
    }
  }

  const businessName = settings.data?.businessName

  return (
    <main className={classes.page}>
      <div className={classes.brand}>
        {settings.data?.logoUrl && <img className={classes.logo} src={settings.data.logoUrl} alt="" />}
        <p className={classes.business}>{businessName ?? 'Kyu'}</p>
      </div>
      <form className={classes.card} onSubmit={handleSubmit}>
        <h1 className={classes.title}>Masuk</h1>
        <p className={classes.purpose}>{purpose}</p>
        <Stack gap="md">
          <TextInput name="username" label="Username" autoComplete="username" autoCapitalize="none" required autoFocus />
          <PasswordInput name="password" label="Password" autoComplete="current-password" required />
          {error && (
            <Alert color="red" variant="light" role="alert">
              {error}
            </Alert>
          )}
          <Button type="submit" size="md" loading={busy} fullWidth>
            Masuk
          </Button>
        </Stack>
      </form>
    </main>
  )
}
