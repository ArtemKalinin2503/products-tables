import { useState, type FormEvent } from 'react'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material'
import type { AddProductPayload } from '../productsSlice'

interface AddFormValues {
  title: string
  price: string
  brand: string
  sku: string
}

interface AddFormErrors {
  title: string
  price: string
  brand: string
  sku: string
}

interface AddProductDialogProps {
  open: boolean
  onClose: () => void
  onAdd: (payload: AddProductPayload) => void
}

const EMPTY_VALUES: AddFormValues = {
  title: '',
  price: '',
  brand: '',
  sku: '',
}

const EMPTY_ERRORS: AddFormErrors = {
  title: '',
  price: '',
  brand: '',
  sku: '',
}

export function AddProductDialog({ open, onClose, onAdd }: AddProductDialogProps) {
  const [values, setValues] = useState<AddFormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<AddFormErrors>(EMPTY_ERRORS)

  const resetForm = () => {
    setValues(EMPTY_VALUES)
    setErrors(EMPTY_ERRORS)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const validate = (): boolean => {
    const priceValue = Number(values.price)
    const nextErrors: AddFormErrors = {
      title: values.title.trim() ? '' : 'Наименование обязательно',
      price:
        values.price.trim() === ''
          ? 'Цена обязательна'
          : Number.isNaN(priceValue) || priceValue <= 0
            ? 'Цена должна быть больше 0'
            : '',
      brand: values.brand.trim() ? '' : 'Вендор обязателен',
      sku: values.sku.trim() ? '' : 'Артикул обязателен',
    }

    setErrors(nextErrors)
    return !nextErrors.title && !nextErrors.price && !nextErrors.brand && !nextErrors.sku
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!validate()) {
      return
    }

    onAdd({
      title: values.title.trim(),
      price: Number(values.price),
      brand: values.brand.trim(),
      sku: values.sku.trim(),
    })
    resetForm()
  }

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle>Добавить товар</DialogTitle>
        <DialogContent>
          <Stack spacing={2} className="pt-2">
            <TextField
              label="Наименование"
              value={values.title}
              onChange={(event) => setValues((prev) => ({ ...prev, title: event.target.value }))}
              error={Boolean(errors.title)}
              helperText={errors.title}
              fullWidth
            />
            <TextField
              label="Цена"
              value={values.price}
              onChange={(event) => setValues((prev) => ({ ...prev, price: event.target.value }))}
              error={Boolean(errors.price)}
              helperText={errors.price}
              fullWidth
            />
            <TextField
              label="Вендор"
              value={values.brand}
              onChange={(event) => setValues((prev) => ({ ...prev, brand: event.target.value }))}
              error={Boolean(errors.brand)}
              helperText={errors.brand}
              fullWidth
            />
            <TextField
              label="Артикул"
              value={values.sku}
              onChange={(event) => setValues((prev) => ({ ...prev, sku: event.target.value }))}
              error={Boolean(errors.sku)}
              helperText={errors.sku}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Отмена</Button>
          <Button type="submit" variant="contained">
            Добавить
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
