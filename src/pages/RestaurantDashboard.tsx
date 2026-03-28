import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, Store } from 'lucide-react';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  image_url: string;
  is_active: boolean;
}

interface MenuItem {
  id: string;
  restaurant_id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  is_available: boolean;
}

const RestaurantDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateRest, setShowCreateRest] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Restaurant form
  const [restName, setRestName] = useState('');
  const [restDesc, setRestDesc] = useState('');
  const [restAddr, setRestAddr] = useState('');

  // Menu item form
  const [itemName, setItemName] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemCategory, setItemCategory] = useState('Main');

  const fetchData = async () => {
    if (!user) return;
    const { data: rests } = await supabase.from('restaurants').select('*').eq('owner_id', user.id).limit(1);
    const rest = rests?.[0] ?? null;
    setRestaurant(rest);
    if (rest) {
      const { data: items } = await supabase.from('menu_items').select('*').eq('restaurant_id', rest.id).order('category');
      setMenuItems(items ?? []);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [user]);

  const createRestaurant = async () => {
    if (!user) return;
    const { error } = await supabase.from('restaurants').insert({
      owner_id: user.id,
      name: restName,
      description: restDesc,
      address: restAddr,
    });
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: 'Restaurant created!' });
    setShowCreateRest(false);
    fetchData();
  };

  const saveMenuItem = async () => {
    if (!restaurant) return;
    const payload = {
      restaurant_id: restaurant.id,
      name: itemName,
      description: itemDesc,
      price: parseFloat(itemPrice),
      category: itemCategory,
    };
    let error;
    if (editingItem) {
      ({ error } = await supabase.from('menu_items').update(payload).eq('id', editingItem.id));
    } else {
      ({ error } = await supabase.from('menu_items').insert(payload));
    }
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: editingItem ? 'Item updated!' : 'Item added!' });
    resetItemForm();
    fetchData();
  };

  const deleteMenuItem = async (id: string) => {
    if (!confirm('Delete this item?')) return;
    await supabase.from('menu_items').delete().eq('id', id);
    toast({ title: 'Item deleted' });
    fetchData();
  };

  const resetItemForm = () => {
    setItemName(''); setItemDesc(''); setItemPrice(''); setItemCategory('Main');
    setEditingItem(null); setShowAddItem(false);
  };

  const startEdit = (item: MenuItem) => {
    setEditingItem(item);
    setItemName(item.name);
    setItemDesc(item.description);
    setItemPrice(String(item.price));
    setItemCategory(item.category);
    setShowAddItem(true);
  };

  if (loading) return <div className="flex items-center justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;

  if (!restaurant) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center gap-6 p-4">
        <Store className="h-16 w-16 text-muted-foreground/40" />
        <h2 className="font-heading text-2xl font-bold text-foreground">Set up your restaurant</h2>
        <Dialog open={showCreateRest} onOpenChange={setShowCreateRest}>
          <DialogTrigger asChild>
            <Button size="lg"><Plus className="mr-2 h-4 w-4" /> Create Restaurant</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle className="font-heading">Create Restaurant</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2"><Label>Name</Label><Input value={restName} onChange={e => setRestName(e.target.value)} /></div>
              <div className="space-y-2"><Label>Description</Label><Textarea value={restDesc} onChange={e => setRestDesc(e.target.value)} /></div>
              <div className="space-y-2"><Label>Address</Label><Input value={restAddr} onChange={e => setRestAddr(e.target.value)} /></div>
              <Button className="w-full" onClick={createRestaurant}>Create</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">{restaurant.name}</h1>
          <p className="text-muted-foreground">{restaurant.address}</p>
        </div>
        <Dialog open={showAddItem} onOpenChange={(open) => { if (!open) resetItemForm(); setShowAddItem(open); }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" /> Add Item</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle className="font-heading">{editingItem ? 'Edit' : 'Add'} Menu Item</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2"><Label>Name</Label><Input value={itemName} onChange={e => setItemName(e.target.value)} /></div>
              <div className="space-y-2"><Label>Description</Label><Textarea value={itemDesc} onChange={e => setItemDesc(e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Price ($)</Label><Input type="number" step="0.01" value={itemPrice} onChange={e => setItemPrice(e.target.value)} /></div>
                <div className="space-y-2"><Label>Category</Label><Input value={itemCategory} onChange={e => setItemCategory(e.target.value)} /></div>
              </div>
              <Button className="w-full" onClick={saveMenuItem}>{editingItem ? 'Update' : 'Add'} Item</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {menuItems.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">No menu items yet. Add your first item!</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {menuItems.map(item => (
            <Card key={item.id} className="animate-fade-in">
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium text-foreground">{item.name}</p>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                  <p className="mt-1 font-heading font-semibold text-primary">${item.price.toFixed(2)} · {item.category}</p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => startEdit(item)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => deleteMenuItem(item.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default RestaurantDashboard;
