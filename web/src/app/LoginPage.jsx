import { useState } from 'react'
import { Alert, Button, Center, Loader, PasswordInput, Stack, TextInput } from '@mantine/core'
import { Navigate, useSearchParams } from 'react-router'
import { useAuth } from './auth.jsx'
import { useResource } from './api.js'
import classes from './LoginPage.module.css'

// Hanya alamat di dalam aplikasi ini yang boleh jadi tujuan setelah masuk.
function nextPath(value) {
  return value && (value.startsWith('/petugas') || value.startsWith('/admin')) ? value : '/petugas'
}

export default function LoginPage() {
  const { user, checking, signIn } = useAuth()
  const [searchParams] = useSearchParams()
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

  if (checking) {
    return (
      <Center h="100vh">
        <Loader size="sm" />
      </Center>
    )
  }
  if (user) return <Navigate to={nextPath(searchParams.get('next'))} replace />

  return (
    <main className={classes.page}>
      <div className={classes.brand}>
        {settings.data?.logoUrl && <img className={classes.logo} src={settings.data.logoUrl} alt="" />}
        <p className={classes.business}>{businessName ?? 'Kyu'}</p>
      </div>
      <form className={classes.card} onSubmit={handleSubmit}>
        <h1 className={classes.title}>Masuk</h1>
        <p className={classes.purpose}>Untuk petugas dan admin. Admin membuka dashboard dari menu Pengaturan.</p>
        <Stack gap="md">
          <TextInput name="username" label="Username" autoComplete="username" autoCapitalize="none" required autoFocus />
          <PasswordInput
            name="password"
            label="Password"
            autoComplete="current-password"
            required
            visibilityToggleButtonProps={{ 'aria-label': 'Tampilkan password' }}
          />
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
