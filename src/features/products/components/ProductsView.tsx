import { useCallback, useEffect, useMemo, useState } from 'react'
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded'
import MoreHorizRoundedIcon from '@mui/icons-material/MoreHorizRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import SyncRoundedIcon from '@mui/icons-material/SyncRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import {
  Alert,
  Box,
  Button,
  Checkbox,
  IconButton,
  InputAdornment,
  LinearProgress,
  Pagination,
  Paper,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Typography,
} from '@mui/material'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import {
  addProductLocal,
  fetchProducts,
  selectSortedProducts,
  setPage,
  setSearch,
  setSort,
  type AddProductPayload,
} from '../productsSlice'
import { AddProductDialog } from './AddProductDialog'

const checkboxBaseSx = {
  width: 22,
  height: 22,
  borderRadius: '4px',
  border: '2px solid #B2B3B9',
  boxSizing: 'border-box',
}

const checkboxIcon = <Box sx={checkboxBaseSx} />

const checkboxCheckedIcon = (
  <Box
    sx={{
      ...checkboxBaseSx,
      borderColor: '#B2B3B9',
      backgroundColor: '#455B9E',
    }}
  />
)

export function ProductsView() {
  const dispatch = useAppDispatch()
  const productsState = useAppSelector((state) => state.products)
  const products = useAppSelector(selectSortedProducts)

  const [searchDraft, setSearchDraft] = useState('')
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [toastOpen, setToastOpen] = useState(false)

  const requestProducts = useCallback(() => {
    void dispatch(
      fetchProducts({
        page: productsState.page,
        limit: productsState.limit,
        search: productsState.search,
      }),
    )
  }, [dispatch, productsState.limit, productsState.page, productsState.search])

  useEffect(() => {
    requestProducts()
  }, [requestProducts])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      dispatch(setSearch(searchDraft))
    }, 400)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [dispatch, searchDraft])

  const totalPages = Math.max(1, Math.ceil(productsState.total / productsState.limit))
  const pageStart = productsState.total === 0 ? 0 : (productsState.page - 1) * productsState.limit + 1
  const pageEnd = Math.min(productsState.page * productsState.limit, productsState.total)
  const priceFormatter = useMemo(() => new Intl.NumberFormat('ru-RU'), [])

  const allChecked = useMemo(() => {
    if (products.length === 0) {
      return false
    }

    return products.every((product) => selectedIds.includes(product.id))
  }, [products, selectedIds])

  const toggleRow = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const toggleAllRows = () => {
    if (allChecked) {
      setSelectedIds([])
      return
    }

    setSelectedIds(products.map((product) => product.id))
  }

  const handleAdd = (payload: AddProductPayload) => {
    dispatch(addProductLocal(payload))
    setAddDialogOpen(false)
    setToastOpen(true)
  }

  return (
    <>
      <Stack spacing={2.5}>
        <Box
          sx={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            px: { xs: 2, md: 3 },
            py: { xs: 2, md: 2.5 },
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={2}
          >
            <Typography variant="h4" fontWeight={700}>
              Товары
            </Typography>
            <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
              <TextField
                placeholder="Найти"
                value={searchDraft}
                onChange={(event) => setSearchDraft(event.target.value)}
                sx={{
                  width: '100%',
                  maxWidth: 1024,
                  '& .MuiOutlinedInput-root': {
                    height: 48,
                    backgroundColor: '#ECECEE',
                    borderRadius: '8px',
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'transparent',
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon color="disabled" />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
          </Stack>
        </Box>

        <Paper
          elevation={0}
          className="overflow-hidden rounded-2xl"
          sx={{
            border: 'none',
            boxShadow: 'none',
          }}
        >
          {productsState.status === 'loading' && <LinearProgress />}
          <Box className="p-4 md:p-6">
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="h6" fontWeight={700}>
                Все позиции
              </Typography>
              <Stack direction="row" spacing={1}>
                <IconButton
                  onClick={requestProducts}
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: '10px',
                    border: '2px solid #E1E1E3',
                    color: '#5A5B70',
                  }}
                >
                  <SyncRoundedIcon sx={{ fontSize: 24 }} />
                </IconButton>
                <Button
                  variant="contained"
                  startIcon={<AddCircleOutlineRoundedIcon sx={{ fontSize: 22 }} />}
                  onClick={() => setAddDialogOpen(true)}
                  sx={{
                    width: 148,
                    minWidth: 148,
                    height: 42,
                    borderRadius: '8px',
                    px: 2,
                    fontSize: 14,
                    fontWeight: 500,
                    textTransform: 'none',
                    '& .MuiButton-startIcon': {
                      marginRight: '8px',
                    },
                  }}
                >
                  Добавить
                </Button>
              </Stack>
            </Stack>
          </Box>

        <TableContainer>
          <Table
            sx={{
              '& .MuiTableCell-root': {
                borderBottom: 'none',
              },
              '& .MuiTableCell-root:first-of-type': {
                paddingLeft: '30px',
              },
              '& .MuiTableCell-root:last-of-type': {
                paddingRight: '160px',
              },
              '& .MuiTableHead-root .MuiTableRow-root, & .MuiTableBody-root .MuiTableRow-root': {
                position: 'relative',
              },
              '& .MuiTableHead-root .MuiTableRow-root::after, & .MuiTableBody-root .MuiTableRow-root::after': {
                content: '""',
                position: 'absolute',
                left: '30px',
                right: '30px',
                bottom: 0,
                borderBottom: '1px solid #B2B3B9',
                pointerEvents: 'none',
              },
              '& .MuiTableHead-root .MuiTableCell-root': {
                color: '#B2B3B9',
                fontWeight: 500,
              },
              '& .MuiTableBody-root .MuiTableRow-root.Mui-selected, & .MuiTableBody-root .MuiTableRow-root.Mui-selected:hover':
                {
                  backgroundColor: 'transparent',
                },
              '& .MuiTableBody-root .MuiTableRow-root.Mui-selected::before': {
                content: '""',
                position: 'absolute',
                left: '30px',
                top: '2px',
                bottom: '2px',
                width: '3px',
                backgroundColor: '#242EDB',
                pointerEvents: 'none',
              },
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={allChecked}
                    onChange={toggleAllRows}
                    icon={checkboxIcon}
                    checkedIcon={checkboxCheckedIcon}
                    sx={{ p: 0 }}
                  />
                </TableCell>
                  <TableCell>Наименование</TableCell>
                  <TableCell>Вендор</TableCell>
                  <TableCell>Артикул</TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={productsState.sortBy === 'rating'}
                      direction={productsState.sortBy === 'rating' ? productsState.sortOrder : 'desc'}
                      onClick={() => dispatch(setSort('rating'))}
                      sx={{
                        '&, &.Mui-active': {
                          color: '#B2B3B9',
                          fontWeight: 500,
                        },
                        '& .MuiTableSortLabel-icon': {
                          color: '#B2B3B9 !important',
                        },
                      }}
                    >
                      Оценка
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={productsState.sortBy === 'price'}
                      direction={productsState.sortBy === 'price' ? productsState.sortOrder : 'desc'}
                      onClick={() => dispatch(setSort('price'))}
                      sx={{
                        '&, &.Mui-active': {
                          color: '#B2B3B9',
                          fontWeight: 500,
                        },
                        '& .MuiTableSortLabel-icon': {
                          color: '#B2B3B9 !important',
                        },
                      }}
                    >
                      Цена, ₽
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right" />
                </TableRow>
              </TableHead>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id} selected={selectedIds.includes(product.id)} hover className="align-top">
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedIds.includes(product.id)}
                        onChange={() => toggleRow(product.id)}
                        icon={checkboxIcon}
                        checkedIcon={checkboxCheckedIcon}
                        sx={{ p: 0 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Box
                          component="img"
                          src={product.thumbnail}
                          alt={product.title}
                          className="h-11 w-11 rounded-md object-cover"
                        />
                        <Box>
                          <Typography fontWeight={700}>{product.title}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {product.category}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Typography fontWeight={700}>{product.brand ?? '—'}</Typography>
                    </TableCell>
                    <TableCell>{product.sku ?? `SKU-${product.id}`}</TableCell>
                    <TableCell>
                      <Typography color={product.rating < 3 ? 'error.main' : 'text.primary'}>
                        {product.rating.toFixed(1)}/5
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {priceFormatter.format(Math.round(product.price * 98))}
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <Button
                          variant="contained"
                          disableElevation
                          sx={{
                            minWidth: 72,
                            height: 28,
                            borderRadius: '999px',
                            px: 0,
                          }}
                        >
                          <AddRoundedIcon fontSize="small" />
                        </Button>
                        <IconButton
                          size="small"
                          sx={{
                            width: 28,
                            height: 28,
                            border: '2px solid #B7BAC4',
                            color: '#9EA3AF',
                          }}
                        >
                          <MoreHorizRoundedIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
                {products.length === 0 && productsState.status !== 'loading' && (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <Typography color="text.secondary">Ничего не найдено</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Stack
            direction={{ xs: 'column', md: 'row' }}
            alignItems={{ xs: 'flex-start', md: 'center' }}
            justifyContent="space-between"
            spacing={2}
            className="p-4 md:p-6"
          >
            <Typography color="text.secondary">
              Показано {pageStart}-{pageEnd} из {productsState.total}
            </Typography>
            <Pagination
              page={productsState.page}
              count={totalPages}
              onChange={(_, page) => {
                setSelectedIds([])
                dispatch(setPage(page))
              }}
              shape="rounded"
              color="primary"
            />
          </Stack>
        </Paper>

        {productsState.error && <Alert severity="error">{productsState.error}</Alert>}
      </Stack>

      <AddProductDialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} onAdd={handleAdd} />

      <Snackbar
        open={toastOpen}
        autoHideDuration={2500}
        onClose={() => setToastOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={() => setToastOpen(false)} severity="success" variant="filled">
          Товар успешно добавлен
        </Alert>
      </Snackbar>
    </>
  )
}
