import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Plus, MapPin } from 'lucide-react';

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  is_available: boolean;
}

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  image_url: string;
}

const RestaurantMenu = () => {
  const { id } = useParams<{ id: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const { toast } = useToast();

  useEffect(() => {
    if (!id) return;
    const fetch = async () => {
      const [{ data: rest }, { data: items }] = await Promise.all([
        supabase.from('restaurants').select('*').eq('id', id).single(),
        supabase.from('menu_items').select('*').eq('restaurant_id', id).eq('is_available', true).order('category'),
      ]);
      setRestaurant(rest);
      setMenuItems(items ?? []);
      setLoading(false);
    };
    fetch();
  }, [id]);

  const handleAdd = (item: MenuItem) => {
    if (!restaurant) return;
    addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
    });
    toast({ title: `${item.name} added to cart` });
  };

  if (loading) return <div className="flex items-center justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;
  if (!restaurant) return <div className="py-20 text-center text-muted-foreground">Restaurant not found</div>;

  const categories = [...new Set(menuItems.map(i => i.category || 'Other'))];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Restaurant header */}
      <div className="mb-8 animate-fade-in">
        <div className="relative mb-4 overflow-hidden rounded-xl bg-muted" style={{ height: 200 }}>
          {restaurant.image_url ? (
            <img src={restaurant.image_url} alt={restaurant.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-6xl">🍽️</div>
          )}
        </div>
        <h1 className="font-heading text-3xl font-bold text-foreground">{restaurant.name}</h1>
        <p className="mt-1 text-muted-foreground">{restaurant.description}</p>
        {restaurant.address && (
          <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" /> {restaurant.address}
          </div>
        )}
      </div>

      {/* Menu */}
      {menuItems.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">No menu items available yet.</p>
      ) : (
        categories.map(cat => (
          <div key={cat} className="mb-8">
            <h2 className="mb-4 font-heading text-xl font-semibold text-foreground">{cat}</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {menuItems.filter(i => (i.category || 'Other') === cat).map(item => (
                <Card key={item.id} className="flex overflow-hidden transition-shadow hover:shadow-md">
                  <CardContent className="flex flex-1 items-center justify-between gap-4 p-4">
                    <div className="flex-1">
                      <h3 className="font-medium text-foreground">{item.name}</h3>
                      <p className="mt-0.5 text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                      <p className="mt-2 font-heading text-lg font-semibold text-primary">${item.price.toFixed(2)}</p>
                    </div>
                    <Button size="icon" onClick={() => handleAdd(item)}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default RestaurantMenu;
