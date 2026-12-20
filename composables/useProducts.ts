// composables/useProducts.ts
import { useCookie, useRoute, navigateTo } from '#imports'
import { useAuth } from '~/composables/useAuth'
import { useCartDrawer } from '~/composables/useCartDrawer'
interface CheckoutResponse {url: string}
interface CartItem {
  _id: string
  title: string
  price: number
  cover?: string
}

export function useProducts() {
  // Global cart stored in cookie
  const cart = useCookie<CartItem[]>('cart', {
  default: () => [],
  watch: true,
  sameSite: 'lax',
  maxAge: 60 * 60 * 24 * 7
})
  const { isOpen } = useCartDrawer()

  // -----------------------------
  // GET ALL PRODUCTS
  // -----------------------------
async function getProducts() {
  try {
    const { data, error } =
      await useFetch('/api/products')
    if (error.value) return []
    return data.value || []
  } catch {
    return []
  }
}

  // -----------------------------
  // GET ONE PRODUCT
  // -----------------------------
async function getProduct(id: string) {
  try {
    const { data, error } =
      await useFetch(`/api/products/${id}`)
    if (error.value) return null
    return data.value
  } catch {
    return null
  }
}

// -----------------------------
// create a new product
// -----------------------------
async function createProduct(payload: any) {
  return await $fetch('/api/products', {
    method: 'POST',
    body: payload
  })
}

// -----------------------------
// update a product
// -----------------------------
async function updateProduct(
  id: string,
  payload: any
) {
  return await $fetch(
    `/api/products/${id}`,
    {
      method: 'PUT',
      body: payload
    }
  )
}

// -----------------------------
// delete a product
// -----------------------------
async function deleteProduct(id: string) {
  return await $fetch(
    `/api/products/${id}`,
    {
      method: 'DELETE'
    }
  )
}

  // -----------------------------
  // ADD TO CART
  // -----------------------------
  function addToCart(product: any) {
    // 1. Meglévő elemek másolása (hogy ne mutáció legyen)
    const currentItems: CartItem[] = cart.value
      ? [...cart.value]
      : []    
    // 2. Új objektum összeállítása
    const minimalProduct: CartItem = {
      _id: String(product._id),
      title: product.title,
      price: Number(product.price),
      cover: product.cover
    }
    // 3. HOZZÁADÁS A LISTÁHOZ (ez hiányzott)
    currentItems.push(minimalProduct)
    // 4. SÜTI FRISSÍTÉSE
    cart.value = currentItems
    // 5. Opcionális: Kosár automatikus megnyitása
    isOpen.value = true
  }


  // -----------------------------
  // REMOVE FROM CART
  // -----------------------------
  function removeFromCart(index: number) {
    const current = cart.value || []
    current.splice(index, 1)
    cart.value = current
  }

  // -----------------------------
  // CLEAR CART
  // -----------------------------
  function clearCart() {
    cart.value = []
  }

  // -----------------------------
  // CART TOTAL
  // -----------------------------
   function cartTotal(): number {
    return (cart.value || []).reduce((sum, item) => sum + item.price,0)
  }

  // -----------------------------
  // CHECKOUT
  // -----------------------------
  async function checkout() {
    const { user, loggedIn } = useAuth()
    console.log('User in checkout:', user.value)
    if (!loggedIn.value) {
      const current = useRoute().fullPath
      return navigateTo(`/login?redirect=${encodeURIComponent(current)}`)
    }
    const { data, error } = await useFetch<CheckoutResponse>('/api/checkout',{
      method: 'POST',
      body: {
        items: cart.value,
        userId: user.value?._id
      }
    })
    if (error.value) {
      console.error('Checkout error:', error.value)
      return
    }
    if (data.value?.url) {
      window.location.href = data.value.url
    }
    }

  return {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    addToCart,
    removeFromCart,
    clearCart,
    cart,
    cartTotal,
    checkout
  }
}
