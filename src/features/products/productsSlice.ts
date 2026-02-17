import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { http } from '../../shared/api/http'
import type { RootState } from '../../app/store'

export interface Product {
  id: number
  title: string
  category: string
  brand?: string
  sku?: string
  rating: number
  price: number
  thumbnail: string
}

interface ProductsResponse {
  products: Product[]
  total: number
  skip: number
  limit: number
}

interface FetchProductsParams {
  page: number
  limit: number
  search: string
}

export interface AddProductPayload {
  title: string
  price: number
  brand: string
  sku: string
}

type SortBy = 'price' | 'rating'
type SortOrder = 'asc' | 'desc'

interface ProductsState {
  items: Product[]
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  total: number
  limit: number
  page: number
  search: string
  sortBy: SortBy
  sortOrder: SortOrder
}

const initialState: ProductsState = {
  items: [],
  status: 'idle',
  error: null,
  total: 0,
  limit: 20,
  page: 1,
  search: '',
  sortBy: 'rating',
  sortOrder: 'desc',
}

export const fetchProducts = createAsyncThunk<
  ProductsResponse,
  FetchProductsParams,
  { rejectValue: string }
>('products/fetchProducts', async ({ page, limit, search }, { rejectWithValue }) => {
  try {
    const skip = (page - 1) * limit

    if (search.trim()) {
      const { data } = await http.get<ProductsResponse>('/products/search', {
        params: { q: search.trim(), limit, skip },
      })

      return data
    }

    const { data } = await http.get<ProductsResponse>('/products', {
      params: { limit, skip },
    })

    return data
  } catch {
    return rejectWithValue('Не удалось загрузить список товаров')
  }
})

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearProducts(state) {
      state.items = []
      state.status = 'idle'
      state.error = null
      state.total = 0
      state.page = 1
      state.search = ''
    },
    setPage(state, action: PayloadAction<number>) {
      state.page = action.payload
    },
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload
      state.page = 1
    },
    setSort(state, action: PayloadAction<SortBy>) {
      if (state.sortBy === action.payload) {
        state.sortOrder = state.sortOrder === 'asc' ? 'desc' : 'asc'
        return
      }

      state.sortBy = action.payload
      state.sortOrder = 'desc'
    },
    addProductLocal(state, action: PayloadAction<AddProductPayload>) {
      const newProduct: Product = {
        // Local records do not come from API, so timestamp-based id avoids collisions across pages.
        id: Date.now(),
        title: action.payload.title,
        price: action.payload.price,
        brand: action.payload.brand,
        sku: action.payload.sku,
        category: 'custom',
        rating: 5,
        thumbnail: 'https://via.placeholder.com/88x88?text=NEW',
      }

      state.items = [newProduct, ...state.items]
      state.total += 1
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.items = action.payload.products
        state.total = action.payload.total
        state.limit = action.payload.limit
        state.status = 'succeeded'
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Не удалось загрузить список товаров'
      })
  },
})

export const { addProductLocal, clearProducts, setPage, setSearch, setSort } = productsSlice.actions

export const selectSortedProducts = (state: RootState): Product[] => {
  const { items, sortBy, sortOrder } = state.products
  const sorted = [...items].sort((a, b) => {
    const diff = a[sortBy] - b[sortBy]
    return sortOrder === 'asc' ? diff : -diff
  })

  return sorted
}

export default productsSlice.reducer
