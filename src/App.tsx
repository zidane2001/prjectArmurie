import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ProductCatalog from './pages/ProductCatalog';
import ProductDetail from './pages/ProductDetail';
import CartPage from './pages/CartPage';
import AuthPage from './pages/AuthPage';
import CheckoutFlow from './pages/CheckoutFlow';
import OrderConfirmation from './pages/OrderConfirmation';
import UserAccount from './pages/UserAccount';
import Layout from './components/Layout';
import { CartProvider } from './contexts/CartContext';
export function App() {
  return <CartProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="catalogue" element={<ProductCatalog />} />
            <Route path="produit/:id" element={<ProductDetail />} />
            <Route path="panier" element={<CartPage />} />
            <Route path="authentification" element={<AuthPage />} />
            <Route path="commande" element={<CheckoutFlow />} />
            <Route path="confirmation" element={<OrderConfirmation />} />
            <Route path="mon-compte/*" element={<UserAccount />} />
          </Route>
        </Routes>
      </Router>
    </CartProvider>;
}