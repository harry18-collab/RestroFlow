import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
import { activeRestaurant, restaurants } from '../data/mockData'
import { usePortalData } from '../context/PortalDataContext'

export function useActiveRestaurant() {
  const { restaurantSlug } = useParams<{ restaurantSlug: string }>()
  const { restaurant: settings } = usePortalData()
  return useMemo(
    () => {
      const selected = restaurants.find((restaurant) => restaurant.slug === restaurantSlug) ?? activeRestaurant
      return selected.slug === activeRestaurant.slug ? { ...selected, name: settings.name, location: settings.location } : selected
    },
    [restaurantSlug, settings],
  )
}
