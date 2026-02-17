import { useEffect } from 'react'
import { Box, CircularProgress, Container, Paper, Stack, Typography } from '@mui/material'
import { useAppDispatch, useAppSelector } from './app/hooks'
import { fetchMe } from './features/auth/authSlice'
import { LoginForm } from './features/auth/components/LoginForm'
import { ProductsView } from './features/products/components/ProductsView'

function App() {
  const dispatch = useAppDispatch()
  const { status, user, accessToken } = useAppSelector((state) => state.auth)

  const isLoading = status === 'loading'
  const isAuthenticated = status === 'authenticated'
  const isSessionBootstrapping = isLoading && Boolean(accessToken) && !user

  useEffect(() => {
    if (accessToken && !user) {
      void dispatch(fetchMe())
    }
  }, [accessToken, dispatch, user])

  if (isAuthenticated) {
    return (
      <Box className="min-h-screen py-3 md:py-4" sx={{ backgroundColor: '#F6F6F6' }}>
        <Container maxWidth={false} disableGutters sx={{ px: 0 }}>
          {isSessionBootstrapping ? (
            <Stack alignItems="center" spacing={2} py={8}>
              <CircularProgress size={28} />
              <Typography color="text.secondary">Проверка сессии...</Typography>
            </Stack>
          ) : (
            <ProductsView />
          )}
        </Container>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: '#F9F9F9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: 527,
          height: 716,
          backgroundColor: '#FFFFFF',
          borderRadius: '32px',
          px: '64px',
          py: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {isSessionBootstrapping ? (
          <Stack alignItems="center" spacing={2} py={8}>
            <CircularProgress size={28} />
            <Typography color="text.secondary">Проверка сессии...</Typography>
          </Stack>
        ) : (
          <Box sx={{ width: '100%' }}>
            <LoginForm />
          </Box>
        )}
      </Paper>
    </Box>
  )
}

export default App
