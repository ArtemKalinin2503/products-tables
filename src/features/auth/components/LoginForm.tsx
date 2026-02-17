import { useState, type FormEvent } from 'react'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import PersonOutlineIcon from '@mui/icons-material/PersonOutline'
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import { clearAuthError, login } from '../authSlice'
import { AuthLogoIcon } from './AuthLogoIcon'

interface FormErrors {
  username: string
  password: string
}

const EMPTY_ERRORS: FormErrors = {
  username: '',
  password: '',
}

export function LoginForm() {
  const dispatch = useAppDispatch()
  const { status, error } = useAppSelector((state) => state.auth)

  const [username, setUsername] = useState('emilys')
  const [password, setPassword] = useState('emilyspass')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [formErrors, setFormErrors] = useState<FormErrors>(EMPTY_ERRORS)

  const isLoading = status === 'loading'

  const validateForm = (): boolean => {
    const nextErrors: FormErrors = {
      username: username.trim() ? '' : 'Логин обязателен',
      password: password.trim() ? '' : 'Пароль обязателен',
    }

    setFormErrors(nextErrors)
    return !nextErrors.username && !nextErrors.password
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!validateForm()) {
      return
    }

    void dispatch(login({ username: username.trim(), password, remember }))
  }

  return (
    <Stack component="form" spacing={2.5} onSubmit={handleSubmit}>
      <Stack alignItems="center">
        <Box className="mb-6 flex items-center justify-center">
          <AuthLogoIcon />
        </Box>
        <Typography
          component="h1"
          fontWeight={700}
          textAlign="center"
          fontSize="40px"
          lineHeight={1.2}
          whiteSpace="nowrap"
        >
          Добро пожаловать!
        </Typography>
        <Typography fontSize="18px" color="#E0E0E0" fontWeight={400} textAlign="center" lineHeight={1.3}>
          Пожалуйста, авторизируйтесь
        </Typography>
      </Stack>

      <TextField
        label="Логин"
        value={username}
        onChange={(event) => {
          setUsername(event.target.value)
          if (formErrors.username) {
            setFormErrors((prev) => ({ ...prev, username: '' }))
          }
          if (error) {
            dispatch(clearAuthError())
          }
        }}
        fullWidth
        error={Boolean(formErrors.username)}
        helperText={formErrors.username}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: '12px',
          },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <PersonOutlineIcon color="disabled" />
            </InputAdornment>
          ),
        }}
      />

      <TextField
        label="Пароль"
        type={showPassword ? 'text' : 'password'}
        value={password}
        onChange={(event) => {
          setPassword(event.target.value)
          if (formErrors.password) {
            setFormErrors((prev) => ({ ...prev, password: '' }))
          }
          if (error) {
            dispatch(clearAuthError())
          }
        }}
        fullWidth
        error={Boolean(formErrors.password) || Boolean(error)}
        helperText={formErrors.password || error}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: '12px',
          },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <LockOutlinedIcon color="disabled" />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={() => setShowPassword((prev) => !prev)} edge="end">
                {showPassword ? (
                  <VisibilityOutlinedIcon color="disabled" />
                ) : (
                  <VisibilityOffOutlinedIcon color="disabled" />
                )}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      <FormControlLabel
        control={<Checkbox checked={remember} onChange={(event) => setRemember(event.target.checked)} />}
        label="Запомнить данные"
      />

      <Button
        type="submit"
        variant="contained"
        size="large"
        disabled={isLoading}
        sx={{ borderRadius: '12px', height: '54px' }}
      >
        {isLoading ? <CircularProgress color="inherit" size={20} /> : 'Войти'}
      </Button>

      <Divider>или</Divider>

      <Typography textAlign="center" color="text.secondary">
        Нет аккаунта?{' '}
        <Link href="https://dummyjson.com/docs/auth" target="_blank" rel="noreferrer">
          Создать
        </Link>
      </Typography>
    </Stack>
  )
}
