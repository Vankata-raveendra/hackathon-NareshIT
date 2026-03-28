import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Order {
  id: string;
  status: string;
  total_amount: number;
  delivery_address: string;
  notes: string;
  created_at: string;
  profiles: { full_name: string } | null;
  order_items: { item_name: string; quantity: number; price: number }[];
}

const statusFlow = ['pending', 'accepted', 'preparing', 'out_for_delivery', 'delivered'] as const;
const statusLabels: Record<string, string> = {
  pending: 'Pending',
  accepted: 'Accepted',
  preparing: 'Preparing',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  rejected: 'Rejected',
};

const RestaurantOrders = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    if (!user) return;
    const { data: rests } = await supabase.from('restaurants').select('id').eq('owner_id', user.id).limit(1);
    const rid = rests?.[0]?.id;
    if (!rid) { setLoading(false); return; }
    setRestaurantId(rid);

    const { data } = await supabase
      .from('orders')
      .select('*, order_items(item_name, quantity, price)')
      .eq('restaurant_id', rid)
      .order('created_at', { ascending: false });

    // Fetch customer profiles separately
    const ordersWithProfiles: Order[] = [];
    for (const order of (data ?? []) as any[]) {
      const { data: profile } = await supabase.from('profiles').select('full_name').eq('user_id', order.customer_id).maybeSingle();
      ordersWithProfiles.push({ ...order, profiles: profile });
    }
    setOrders(ordersWithProfiles);
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, [user]);

  useEffect(() => {
    if (!restaurantId) return;
    const channel = supabase
      .channel('restaurant-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders', filter: `restaurant_id=eq.${restaurantId}` }, () => fetchOrders())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [restaurantId]);

  const updateStatus = async (orderId: string, newStatus: string) => {
    const { error } = await supabase.from('orders').update({ status: newStatus as any }).eq('id', orderId);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: `Order ${statusLabels[newStatus]}` });
    fetchOrders();
  };

  if (loading) return <div className="flex items-center justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 font-heading text-3xl font-bold text-foreground">Incoming Orders</h1>
      {orders.length === 0 ? (
        <p className="py-10 text-center text-muted-foreground">No orders yet.</p>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <Card key={order.id} className="animate-fade-in">
              <CardContent className="p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-heading font-semibold text-foreground">
                      {order.profiles?.full_name || 'Customer'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>
                  <Badge variant="secondary">{statusLabels[order.status]}</Badge>
                </div>

                <div className="mb-3 space-y-1 text-sm">
                  {order.order_items?.map((item, i) => (
                    <div key={i} className="flex justify-between text-muted-foreground">
                      <span>{item.quantity}× {item.item_name}</span>
                      <span>${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="mb-3 text-sm text-muted-foreground">
                  📍 {order.delivery_address}
                  {order.notes && <p className="mt-1">📝 {order.notes}</p>}
                </div>

                <div className="flex items-center justify-between border-t border-border pt-3">
                  <span className="font-heading font-bold text-primary">${Number(order.total_amount).toFixed(2)}</span>

                  {order.status !== 'delivered' && order.status !== 'rejected' && (
                    <div className="flex gap-2">
                      {order.status === 'pending' && (
                        <Button variant="destructive" size="sm" onClick={() => updateStatus(order.id, 'rejected')}>
                          Reject
                        </Button>
                      )}
                      <Select onValueChange={(val) => updateStatus(order.id, val)}>
                        <SelectTrigger className="w-40">
                          <SelectValue placeholder="Update Status" />
                        </SelectTrigger>
                        <SelectContent>
                          {statusFlow
                            .filter(s => statusFlow.indexOf(s) > statusFlow.indexOf(order.status as any))
                            .map(s => (
                              <SelectItem key={s} value={s}>{statusLabels[s]}</SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default RestaurantOrders;
