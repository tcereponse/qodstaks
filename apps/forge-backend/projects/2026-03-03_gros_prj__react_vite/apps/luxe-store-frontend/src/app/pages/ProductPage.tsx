import { useParams } from 'react-router-dom'
import { Card, Button } from '@heroui/react'
import { ShoppingCart } from 'lucide-react'
import { useAppStore } from '../store/index.ts'

export default function ProductPage() {
  const { id } = useParams()
  const addToCart = useAppStore((state) => state.addToCart)

  const handleAddToCart = () => {
    addToCart({
      id: id || '1',
      name: 'Premium Product',
      price: 299.99,
      quantity: 1,
      imageUrl: 'https://via.placeholder.com/300'
    })
  }

  return (
    <div className="p-8